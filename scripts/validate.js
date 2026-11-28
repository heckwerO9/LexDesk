'use strict';

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const ejs = require('ejs');

const root = path.join(__dirname, '..');
const passes = [];
const failures = [];

function ok(name, detail) {
  passes.push((detail ? name + ' — ' + detail : name));
}

function fail(name, detail) {
  failures.push((detail ? name + ' — ' + detail : name));
}

function assert(condition, name, detail) {
  if (condition) ok(name, detail);
  else fail(name, detail);
}

function walk(dir, extension) {
  const results = [];
  fs.readdirSync(dir, { withFileTypes: true }).forEach(entry => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walk(full, extension));
    else if (entry.name.endsWith(extension)) results.push(full);
  });
  return results;
}

const sampleLocals = {
  title: 'Validation',
  page: 'validation',
  mode: 'edit',
  id: '1',
  scope: 'upcoming',
  canDelete: true,
  user: { id: 1, username: 'admin', fullName: 'Admin User', role: 'ADMIN' },
  q: 'Rahul',
  search: 'Rahul',
  status: 'ACTIVE',
  category: 'Property',
  caseId: '1',
  error: '',
  notice: '',
  message: 'Validation message',
  flash: null,
  currentPath: '/dashboard',
  clientRow: {},
  caseRow: {},
  hearingRow: {},
  clients: [],
  cases: [],
  hearings: [],
  documents: [],
  totalResults: 0,
  formatDate: value => String(value || ''),
  formatDateTime: value => String(value || ''),
  formatBytes: value => String(value || ''),
  statusClass: () => 'badge'
};

function validateTemplates() {
  const templates = walk(path.join(root, 'views'), '.ejs');
  assert(templates.length >= 15, 'EJS template discovery', templates.length + ' templates found');

  templates.forEach(file => {
    const relative = path.relative(root, file);
    const source = fs.readFileSync(file, 'utf8');

    try {
      ejs.compile(source, { filename: file });
      ok('EJS compile ' + relative);
    } catch (error) {
      fail('EJS compile ' + relative, error.message);
    }

    const includePattern = /<%-?\s*include\(\s*['"]([^'"]+)['"]/g;
    let match;
    while ((match = includePattern.exec(source)) !== null) {
      const includePath = match[1].endsWith('.ejs') ? match[1] : match[1] + '.ejs';
      const resolved = path.resolve(path.dirname(file), includePath);
      assert(fs.existsSync(resolved), 'EJS include ' + relative + ' -> ' + match[1]);
    }

    const scriptBlocks = source.match(/<script[\s\S]*?<\/script>/g) || [];
    const ejsInScript = scriptBlocks.some(block => block.includes('<%'));
    assert(!ejsInScript, 'No EJS tags inside browser JavaScript ' + relative);

    try {
      ejs.render(source, sampleLocals, { filename: file });
      ok('EJS render ' + relative);
    } catch (error) {
      fail('EJS render ' + relative, error.message);
    }
  });
}

function validateJavaScript() {
  const files = [
    'server.js',
    'middleware.js',
    'public/js/app.js',
    'public/js/demo-data.js',
    'scripts/validate.js',
    'scripts/generate-samples.js'
  ];
  files.forEach(relative => {
    try {
      new vm.Script(fs.readFileSync(path.join(root, relative), 'utf8'), { filename: relative });
      ok('JavaScript syntax ' + relative);
    } catch (error) {
      fail('JavaScript syntax ' + relative, error.message);
    }
  });
}

function validateDependencies() {
  ['express', 'ejs', 'cookie-parser'].forEach(name => {
    try {
      require.resolve(name, { paths: [root] });
      ok('Dependency ' + name);
    } catch (error) {
      fail('Dependency ' + name, error.message);
    }
  });

  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  ['express', 'ejs', 'cookie-parser'].forEach(name => {
    assert(pkg.dependencies && pkg.dependencies[name], 'package.json declares ' + name);
  });
  assert(pkg.scripts && pkg.scripts.start === 'node server.js', 'package.json start script');
}

function validateRoutes() {
  const source = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
  const registered = new Set();
  const pattern = /app\.(get|post)\(\s*['"]([^'"]+)['"]/g;
  let match;
  while ((match = pattern.exec(source)) !== null) registered.add(match[2]);

  [
    '/', '/login', '/logout', '/dashboard',
    '/clients', '/clients/new', '/clients/:id', '/clients/:id/edit',
    '/cases', '/cases/new', '/cases/:id', '/cases/:id/edit',
    '/hearings', '/hearings/new', '/hearings/:id/edit',
    '/documents', '/documents/:id', '/search'
  ].forEach(route => {
    assert(registered.has(route), 'Route registered ' + route);
  });

  assert(/module\.exports\s*=\s*app/.test(source), 'Express app exported for Vercel');
  assert(/if\s*\(require\.main === module\)/.test(source), 'Local listen is guarded');
}

function validateSeedData() {
  const demo = require(path.join(root, 'public/js/demo-data.js')).buildDemoData();
  const counts = { users: 3, clients: 6, cases: 8, hearings: 6, documents: 8 };
  Object.keys(counts).forEach(key => {
    assert(demo[key].length === counts[key], 'Demo count ' + key, demo[key].length + ' records');
  });

  const clientNames = demo.clients.map(row => row.full_name);
  ['Rahul Sharma', 'Priya Verma', 'Amit Patel', 'Neha Singh', 'Arjun Mehta', 'Sneha Gupta'].forEach(name => {
    assert(clientNames.includes(name), 'Demo client ' + name);
  });

  const caseTitles = demo.cases.map(row => row.case_title);
  ['Property Dispute - Sunita Villa', 'Custody Battle - Minors A & B', 'Contract Breach - Tech Ltd.', 'Assault Case - State vs. Ravi', 'Civil Suit - Partition Property', 'Corporate Merger - ABC Corp.', 'Divorce Proceedings - Aisha Khan', 'Injury Claim - Two-Wheeler Accident'].forEach(title => {
    assert(caseTitles.includes(title), 'Demo case ' + title);
  });

  const statuses = new Set(demo.cases.map(row => row.case_status));
  ['ACTIVE', 'PENDING', 'HEARING', 'CLOSED', 'UNDER REVIEW'].forEach(status => {
    assert(statuses.has(status), 'Case status present ' + status);
  });

  const requiredCaseFields = ['case_number', 'case_title', 'client_id', 'case_type', 'court_name', 'assigned_advocate', 'filing_date', 'next_hearing_date', 'case_status', 'description'];
  demo.cases.forEach(row => {
    const missing = requiredCaseFields.filter(field => row[field] === undefined || row[field] === null || row[field] === '');
    assert(missing.length === 0, 'Case fields ' + row.case_number, missing.length ? 'missing ' + missing.join(', ') : 'complete');
  });

  const requiredHearingFields = ['case_number', 'client_name', 'court_room', 'hearing_date', 'hearing_time', 'judge', 'purpose', 'status'];
  demo.hearings.forEach(row => {
    const missing = requiredHearingFields.filter(field => row[field] === undefined || row[field] === null || row[field] === '');
    assert(missing.length === 0, 'Hearing fields ' + row.id, missing.length ? 'missing ' + missing.join(', ') : 'complete');
  });

  const docNames = demo.documents.map(row => row.original_name);
  ['Petition.pdf', 'Affidavit.pdf', 'Evidence_Report.pdf', 'Court_Order.pdf', 'Legal_Notice.pdf', 'Contract_Agreement.pdf', 'Case_Summary.pdf', 'Identity_Proof.pdf'].forEach(name => {
    assert(docNames.includes(name), 'Demo document ' + name);
  });

  demo.documents.forEach(row => {
    const sample = path.join(root, 'public', row.sample_file || '');
    assert(fs.existsSync(sample), 'Sample PDF exists ' + row.original_name, row.sample_file);
  });

  const appSource = fs.readFileSync(path.join(root, 'public/js/app.js'), 'utf8');
  assert(/function initStorage/.test(appSource), 'app.js defines initStorage');
  assert(/function seedSampleData/.test(appSource), 'app.js defines seedSampleData');
  assert(/initStorage\(\);/.test(appSource), 'app.js calls initStorage during boot');
  assert(/seedIfEmpty/.test(appSource), 'Seeding is idempotent per storage key');
  assert(/window\.LexDesk\s*=/.test(appSource), 'app.js exposes LexDesk API');
  assert(!/hearing_time'\s*:/.test(appSource), 'No malformed hearing_time property');
}

validateTemplates();
validateJavaScript();
validateDependencies();
validateRoutes();
validateSeedData();

console.log('Validation passed: ' + passes.length);
console.log('Validation failed: ' + failures.length);
if (failures.length) {
  failures.forEach(item => console.error('FAIL: ' + item));
  process.exit(1);
}
console.log('All LexDesk validation checks passed.');
