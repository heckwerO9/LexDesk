'use strict';

const { spawn } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');
const port = Number(process.env.TEST_PORT) || 4173;
const base = 'http://127.0.0.1:' + port;
const results = [];

function record(name, condition, detail) {
  results.push({ name, ok: !!condition, detail: detail || '' });
  console.log((condition ? 'PASS' : 'FAIL') + ' ' + name + (detail ? ' — ' + detail : ''));
}

function cookieFrom(response) {
  const header = response.headers.get('set-cookie') || '';
  return header.split(';')[0];
}

async function request(url, options) {
  return fetch(base + url, Object.assign({ redirect: 'manual' }, options || {}));
}

async function waitForServer() {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    try {
      const response = await fetch(base + '/login', { redirect: 'manual' });
      if (response.status === 200) return;
    } catch (e) {
      // Server is still starting.
    }
    await new Promise(resolve => setTimeout(resolve, 150));
  }
  throw new Error('Local server did not start.');
}

(async function () {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: root,
    env: Object.assign({}, process.env, { PORT: String(port) }),
    stdio: ['ignore', 'pipe', 'pipe']
  });
  let serverOutput = '';
  child.stdout.on('data', chunk => { serverOutput += chunk.toString(); });
  child.stderr.on('data', chunk => { serverOutput += chunk.toString(); });

  try {
    await waitForServer();

    let response = await request('/');
    record('GET /', response.status === 200, 'status ' + response.status);

    response = await request('/login');
    record('GET /login', response.status === 200, 'status ' + response.status);

    response = await request('/dashboard');
    record('GET /dashboard without cookie redirects', response.status === 302 && response.headers.get('location') === '/login', 'status ' + response.status);

    response = await request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'wrong' })
    });
    record('POST /login rejects bad password', response.status === 401, 'status ' + response.status);

    response = await request('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });
    const cookie = cookieFrom(response);
    const loginBody = await response.json();
    record('POST /login success', response.status === 200 && loginBody.success === true && cookie.includes('lexdesk_auth='), 'status ' + response.status);

    const authHeaders = { Cookie: cookie };
    const protectedPaths = [
      ['/dashboard', 'Administrator Dashboard'],
      ['/clients', 'Client Directory'],
      ['/cases', 'Case Register'],
      ['/hearings?scope=all', 'Hearing Calendar'],
      ['/hearings?scope=upcoming', 'Hearing Calendar'],
      ['/documents', 'Document Vault'],
      ['/search', 'Global Search'],
      ['/search?q=Rahul', 'Global Search'],
      ['/clients/new', 'Add New Client'],
      ['/clients/1', 'Client details'],
      ['/clients/1/edit', 'Edit Client'],
      ['/cases/new', 'Create New Case'],
      ['/cases/1', 'Case details'],
      ['/cases/1/edit', 'Edit Case'],
      ['/hearings/new', 'Schedule Hearing'],
      ['/hearings/1/edit', 'Edit Hearing'],
      ['/documents/1', 'Document details']
    ];

    for (const [url, marker] of protectedPaths) {
      response = await request(url, { headers: authHeaders });
      const body = await response.text();
      record('GET ' + url, response.status === 200 && body.includes(marker), 'status ' + response.status);
    }

    response = await request('/samples/Petition.pdf');
    record('GET /samples/Petition.pdf', response.status === 200 && (response.headers.get('content-type') || '').includes('application/pdf'), 'status ' + response.status);

    response = await request('/dashboard', { headers: { Cookie: 'lexdesk_auth={malformed-json}' } });
    record('Malformed cookie never 500s', response.status === 302, 'status ' + response.status);

    response = await request('/dashboard', { headers: { Cookie: 'lexdesk_auth=' + encodeURIComponent(JSON.stringify({ username: 'intruder', role: 'ADMIN', fullName: 'Intruder' })) } });
    record('Forged cookie rejected', response.status === 302, 'status ' + response.status);

    response = await request('/logout', { headers: authHeaders });
    record('GET /logout clears cookie and redirects', response.status === 302 && response.headers.get('location') === '/login', 'status ' + response.status);

    response = await request('/definitely-not-a-page');
    record('404 handler', response.status === 404, 'status ' + response.status);

    const failed = results.filter(item => !item.ok);
    console.log('\nHTTP checks passed: ' + (results.length - failed.length) + '/' + results.length);
    if (failed.length) {
      console.error(serverOutput);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error);
    console.error(serverOutput);
    process.exitCode = 1;
  } finally {
    child.kill('SIGTERM');
  }
})();
