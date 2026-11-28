'use strict';

const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const { viewLocals } = require('./middleware');

const app = express();

// Essential middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(cookieParser()); // Add cookie parser
app.use(viewLocals); // Add view locals (statusClass, formatDate, etc.)

// EJS configuration
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.disable('x-powered-by');

// Minimal in-memory user store (only admin demo)
const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' }
];

// Authentication: validate against demo users
function authenticate(username, password) {
  const user = DEMO_USERS.find(u => u.username === username && u.password === password);
  return user || null;
}

// Login route - sets auth cookie on success
app.post('/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const user = authenticate(username, password);
  if (user) {
    // Set auth cookie for session persistence
    res.cookie('lexdesk_auth', JSON.stringify(user));
    return res.json({ success: true, user });
  }
  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// Dashboard route - checks auth cookie
app.get('/dashboard', (req, res) => {
  // Check for auth cookie
  const authCookie = req.cookies.lexdesk_auth;
  let user = null;
  
  if (authCookie) {
    try {
      user = JSON.parse(authCookie);
      // Verify the user still exists in our demo users
      const validUser = DEMO_USERS.find(u => u.username === user.username && u.password === user.password);
      if (validUser) {
        user = validUser;
      } else {
        // Invalid cookie, clear it
        res.clearCookie('lexdesk_auth');
      }
    } catch (e) {
      // Malformed cookie, clear it
      res.clearCookie('lexdesk_auth');
    }
  }
  
  // Pass safe placeholder data - if no auth cookie, still render with defaults
  const safeUser = user || { role: 'STAFF', fullName: 'User' };
  const safeMyCases = user ? 5 : 0;
  const safeTotalClients = user ? 3 : 0;
  const safeTotalCases = user ? 10 : 0;
  const safeUpcomingHearings = user ? 3 : 0;
  const safeTotalDocuments = user ? 5 : 0;
  
  return res.render('dashboard', { 
    title: 'Dashboard', 
    user: safeUser, 
    myCases: safeMyCases,
    totalClients: safeTotalClients,
    totalCases: safeTotalCases,
    upcomingHearings: safeUpcomingHearings,
    totalDocuments: safeTotalDocuments
  });
});

// Clients route
app.get('/clients', (req, res) => {
  const safeUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : { role: 'ADMIN', fullName: 'Admin User' };
  const safeClients = [];
  return res.render('clients', { 
    title: 'Clients', 
    user: safeUser,
    clients: safeClients
  });
});

// Cases route
app.get('/cases', (req, res) => {
  const safeUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : { role: 'ADMIN', fullName: 'Admin User' };
  const safeCases = [];
  return res.render('cases', { 
    title: 'Cases', 
    user: safeUser,
    cases: safeCases
  });
});

// Hearings route
app.get('/hearings', (req, res) => {
  const safeUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : { role: 'ADMIN', fullName: 'Admin User' };
  const safeHearings = [];
  return res.render('hearings', { 
    title: 'Hearings', 
    user: safeUser,
    hearings: safeHearings
  });
});

// Documents route
app.get('/documents', (req, res) => {
  const safeUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : { role: 'ADMIN', fullName: 'Admin User' };
  const safeDocuments = [];
  return res.render('documents', { 
    title: 'Documents', 
    user: safeUser,
    documents: safeDocuments
  });
});

// Root route - render login page
app.get('/', (req, res) => {
  // Clear any stale auth cookie on fresh page load
  res.clearCookie('lexdesk_auth');
  return res.render('login', { title: 'LexDesk Login' });
});

// Search route - renders search page with optional query
app.get('/search', (req, res) => {
  const q = req.query.q || '';
  const safeUser = req.cookies.lexdesk_auth ? JSON.parse(req.cookies.lexdesk_auth) : { role: 'ADMIN', fullName: 'Admin User' };
  return res.render('search', { 
    title: 'Search Results', 
    q: q,
    cases: [],
    clients: [],
    user: safeUser
  });
});

// Logout route - clear auth cookie
app.get('/logout', (req, res) => {
  res.clearCookie('lexdesk_auth');
  return res.redirect('/');
});

// 404 handler
app.use((req, res) => {
  return res.status(404).render('error', { 
    title: '404', 
    status: 404, 
    message: 'Page not found' 
  });
});

// General error-handling middleware
// Must be placed after all other app.use() and routes definitions
app.use((err, req, res, next) => {
  console.error('Express error handler caught:', err.message);
  console.error(err.stack);
  // Render error page or send JSON error response
  res.status(err.status || 500).render('error', {
    title: 'Error',
    status: err.status || 500,
    message: err.message || 'Internal Server Error'
  });
});

module.exports = app;