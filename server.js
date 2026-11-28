'use strict';

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const { viewLocals, flash, parseAuthCookie } = require('./middleware');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser());
app.use(viewLocals);
app.use(flash);

const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' }
];

function publicUser(user) {
  if (!user) return null;
  return { id: user.id, username: user.username, fullName: user.fullName, role: user.role };
}

function authenticate(username, password) {
  return DEMO_USERS.find(function (user) {
    return user.username === String(username || '').trim() && user.password === String(password || '');
  }) || null;
}

function getValidUser(req, res) {
  const cookieUser = parseAuthCookie(req);
  if (!cookieUser) return null;
  const valid = DEMO_USERS.find(function (user) {
    return user.username === cookieUser.username && user.role === cookieUser.role;
  });
  if (!valid) {
    if (res && typeof res.clearCookie === 'function') res.clearCookie('lexdesk_auth', { path: '/' });
    return null;
  }
  return publicUser(valid);
}

function authGuard(req, res, next) {
  const user = getValidUser(req, res);
  if (!user) return res.redirect('/login');
  res.locals.user = user;
  res.locals.canDelete = user.role === 'ADMIN' || user.role === 'ADVOCATE';
  return next();
}

function renderPage(res, view, options) {
  return res.render(view, Object.assign({
    title: 'LexDesk',
    user: res.locals.user || null,
    canDelete: !!res.locals.canDelete,
    q: '',
    scope: 'upcoming'
  }, options || {}));
}

// Public authentication pages
app.get('/', function (req, res) {
  return renderPage(res, 'login', { title: 'Sign in', page: 'login' });
});

app.get('/login', function (req, res) {
  return renderPage(res, 'login', { title: 'Sign in', page: 'login' });
});

app.post('/login', function (req, res) {
  const username = String((req.body && req.body.username) || '').trim();
  const password = String((req.body && req.body.password) || '');
  const user = authenticate(username, password);

  if (!user) {
    if (req.is('application/json')) {
      return res.status(401).json({ success: false, message: 'Invalid username or password.' });
    }
    return renderPage(res, 'login', {
      title: 'Sign in',
      page: 'login',
      error: 'Invalid username or password.'
    });
  }

  res.cookie('lexdesk_auth', JSON.stringify(publicUser(user)), {
    httpOnly: true,
    sameSite: 'lax',
    secure: req.secure || req.headers['x-forwarded-proto'] === 'https',
    maxAge: 8 * 60 * 60 * 1000,
    path: '/'
  });

  if (req.is('application/json')) {
    return res.json({ success: true, user: publicUser(user) });
  }
  return res.redirect('/dashboard');
});

function logout(req, res) {
  res.clearCookie('lexdesk_auth', { path: '/' });
  return res.redirect('/login');
}
app.get('/logout', logout);
app.post('/logout', logout);

// Protected pages
app.get('/dashboard', authGuard, function (req, res) {
  return renderPage(res, 'dashboard', { title: 'Dashboard', page: 'dashboard' });
});

app.get('/clients', authGuard, function (req, res) {
  return renderPage(res, 'clients', {
    title: 'Clients',
    page: 'clients',
    search: String(req.query.search || '')
  });
});

app.get('/clients/new', authGuard, function (req, res) {
  return renderPage(res, 'client-form', { title: 'New Client', page: 'client-form', mode: 'create', clientRow: {} });
});

app.get('/clients/:id/edit', authGuard, function (req, res) {
  return renderPage(res, 'client-form', {
    title: 'Edit Client',
    page: 'client-form',
    mode: 'edit',
    id: req.params.id,
    clientRow: {}
  });
});

app.get('/clients/:id', authGuard, function (req, res) {
  return renderPage(res, 'client-detail', {
    title: 'Client Details',
    page: 'client-detail',
    id: req.params.id
  });
});

app.get('/cases', authGuard, function (req, res) {
  return renderPage(res, 'cases', {
    title: 'Cases',
    page: 'cases',
    search: String(req.query.search || ''),
    status: String(req.query.status || ''),
    category: String(req.query.category || '')
  });
});

app.get('/cases/new', authGuard, function (req, res) {
  return renderPage(res, 'case-form', { title: 'New Case', page: 'case-form', mode: 'create', caseRow: {} });
});

app.get('/cases/:id/edit', authGuard, function (req, res) {
  return renderPage(res, 'case-form', {
    title: 'Edit Case',
    page: 'case-form',
    mode: 'edit',
    id: req.params.id,
    caseRow: {}
  });
});

app.get('/cases/:id', authGuard, function (req, res) {
  return renderPage(res, 'case-detail', {
    title: 'Case Details',
    page: 'case-detail',
    id: req.params.id
  });
});

app.get('/hearings', authGuard, function (req, res) {
  const requested = String(req.query.scope || 'upcoming');
  const scope = ['all', 'upcoming', 'completed'].indexOf(requested) !== -1 ? requested : 'upcoming';
  return renderPage(res, 'hearings', { title: 'Hearings', page: 'hearings', scope: scope });
});

app.get('/hearings/new', authGuard, function (req, res) {
  return renderPage(res, 'hearing-form', {
    title: 'Schedule Hearing',
    page: 'hearing-form',
    mode: 'create',
    hearingRow: {}
  });
});

app.get('/hearings/:id/edit', authGuard, function (req, res) {
  return renderPage(res, 'hearing-form', {
    title: 'Edit Hearing',
    page: 'hearing-form',
    mode: 'edit',
    id: req.params.id,
    hearingRow: {}
  });
});

app.get('/documents', authGuard, function (req, res) {
  return renderPage(res, 'documents', {
    title: 'Documents',
    page: 'documents',
    caseId: String(req.query.case_id || ''),
    search: String(req.query.search || '')
  });
});

app.get('/documents/:id', authGuard, function (req, res) {
  return renderPage(res, 'document-detail', {
    title: 'Document Details',
    page: 'document-detail',
    id: req.params.id
  });
});

app.get('/search', authGuard, function (req, res) {
  return renderPage(res, 'search', {
    title: 'Global Search',
    page: 'search',
    q: String(req.query.q || '')
  });
});

// 404 and error handlers
app.use(function (req, res) {
  return res.status(404).render('error', {
    title: '404',
    status: 404,
    message: 'Page not found',
    user: res.locals.user || null
  });
});

app.use(function (err, req, res, next) {
  console.error('Express error handler caught:', err && err.message);
  console.error(err && err.stack);
  if (res.headersSent) return next(err);
  return res.status(err.status || 500).render('error', {
    title: 'Error',
    status: err.status || 500,
    message: err.message || 'Internal Server Error',
    user: res.locals.user || null
  });
});

if (require.main === module) {
  const port = Number(process.env.PORT) || 3000;
  app.listen(port, function () {
    console.log('LexDesk listening on http://localhost:' + port);
  });
}

module.exports = app;
