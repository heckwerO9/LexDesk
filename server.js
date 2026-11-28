'use strict';

const express = require('express');
const path = require('path');

const app = express();

// Essential middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// Minimal in-memory user store (matches demo accounts)
const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' },
  { id: 2, username: 'advocate', password: 'advocate123', fullName: 'Advocate User', role: 'ADVOCATE' },
  { id: 3, username: 'staff', password: 'staff123', fullName: 'Staff User', role: 'STAFF' }
];
let serverUsers = DEMO_USERS;

// Authentication routes

// Login — validates against demo users and signals client-side auth
app.post('/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const user = serverUsers.find(u => u.username === username && u.password === password);
  if (user) {
    // Signal client-side: redirect to dashboard
    // Client-side LexDesk login handler will set localStorage 'lexdesk_currentUser'
    return res.redirect('/dashboard');
  } else {
    return res.status(401).render('login', { title: 'Sign in', error: 'Invalid username or password.', notice: null });
  }
});

// Logout — signal client-side to clear auth state
app.get('/logout', (req, res) => {
  res.clearCookie('lexdesk.sid');
  return res.redirect('/');
});

// Page routes — all read from client-side localStorage via LexDesk

app.get('/', (req, res) => {
  return res.render('login', { title: 'LexDesk Login' });
});

app.get('/dashboard', (req, res) => {
  // Pass safe placeholder objects - client-side JavaScript will populate actual data from localStorage
  const safeUser = { role: 'STAFF', fullName: 'User' };
  const safeMyCases = 0;
  return res.render('dashboard', { title: 'Dashboard', user: safeUser, myCases: safeMyCases });
});

app.get('/clients', (req, res) => {
  return res.render('clients', { title: 'Clients' });
});

app.get('/cases', (req, res) => {
  return res.render('cases', { title: 'Cases' });
});

app.get('/hearings', (req, res) => {
  return res.render('hearings', { title: 'Hearings' });
});

app.get('/documents', (req, res) => {
  return res.render('documents', { title: 'Documents' });
});

// Catch-all 404
app.use((req, res) => {
  res.status(404).render('error', {
    title: 'Page not found',
    status: 404,
    message: 'The page you are looking for does not exist or has been moved.',
    user: null
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('[LexDesk] Unhandled error:', err);
  if (res.headersSent) return next(err);
  res.status(500).render('error', {
    title: 'Something went wrong',
    status: 500,
    message: 'An unexpected error occurred. Please try again.',
    user: null
  });
});

// Export app for Vercel serverless functions
// Keep app.listen() for local npm start compatibility
if (require.main === module) {
  const PORT = Number(process.env.PORT) || 3000;
  app.listen(PORT, () => {
    console.log(`LexDesk Legal Case Management running at http://localhost:${PORT}`);
    console.log('Demo accounts: admin/admin123, advocate/advocate123, staff/staff123');
  });
} else {
  module.exports = app;
}