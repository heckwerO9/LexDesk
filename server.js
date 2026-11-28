'use strict';

const express = require('express');
const session = require('express-session');
const path = require('path');

const { flash, viewLocals } = require('./middleware');

const authRoutes = require('./routes/auth');
const dashboardRoutes = require('./routes/dashboard');
const caseRoutes = require('./routes/cases');
const clientRoutes = require('./routes/clients');
const hearingRoutes = require('./routes/hearings');
const documentRoutes = require('./routes/documents');
const searchRoutes = require('./routes/search');

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.use(
  session({
    name: 'lexdesk.sid',
    secret: process.env.SESSION_SECRET || 'lexdesk-local-demo-secret-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: 8 * 60 * 60 * 1000
    }
  })
);

app.use(flash);
app.use(viewLocals);

app.get('/', (req, res) => {
  res.redirect(req.session.user ? '/dashboard' : '/login');
});

app.use(authRoutes);
app.use(dashboardRoutes);
app.use(caseRoutes);
app.use(clientRoutes);
app.use(hearingRoutes);
app.use(documentRoutes);
app.use(searchRoutes);

// 404
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    status: 404,
    message: 'The page you are looking for does not exist or has been moved.',
    user: req.session.user || null
  });
});

// 500 / unexpected errors
app.use((err, req, res, next) => {
  console.error('[LexDesk] Unhandled error:', err);
  if (res.headersSent) return next(err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    status: 500,
    message: 'An unexpected error occurred. Please try again.',
    user: req.session.user || null
  });
});

app.listen(PORT, () => {
  console.log(`LexDesk Legal Case Management running at http://localhost:${PORT}`);
  console.log('Demo accounts: admin/admin123, advocate/advocate123, staff/staff123');
});
