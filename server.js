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

// Minimal in-memory user store (only admin demo)
const DEMO_USERS = [
  { id: 1, username: 'admin', password: 'admin123', fullName: 'Admin User', role: 'ADMIN' }
];
let serverUsers = DEMO_USERS;

// Authentication: validate against demo users
function authenticate(username, password) {
  const user = DEMO_USERS.find(u => u.username === username && u.password === password);
  return user || null;
}

// Login route
app.post('/login', (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const user = authenticate(username, password);
  if (user) {
    // Signal client-side: set user and redirect to dashboard
    return res.json({ success: true, user });
  }
  return res.status(401).json({ success: false, message: 'Invalid credentials' });
});

// Dashboard route - passes safe placeholder data
app.get('/dashboard', (req, res) => {
  // Pass safe placeholder - client-side JavaScript will populate from localStorage
  const safeUser = { role: 'ADMIN', fullName: 'Admin User' };
  const safeMyCases = 0;
  const safeTotalClients = 0;
  const safeTotalCases = 0;
  const safeUpcomingHearings = 0;
  const safeTotalDocuments = 0;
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

// Clients route - passes safe placeholder data
app.get('/clients', (req, res) => {
  // Pass safe placeholder data
  const safeUser = { role: 'ADMIN', fullName: 'Admin User' };
  const safeClients = [];
  return res.render('clients', { 
    title: 'Clients', 
    user: safeUser,
    clients: safeClients
  });
});

// Cases route - passes safe placeholder data
app.get('/cases', (req, res) => {
  // Pass safe placeholder data
  const safeUser = { role: 'ADMIN', fullName: 'Admin User' };
  const safeCases = [];
  return res.render('cases', { 
    title: 'Cases', 
    user: safeUser,
    cases: safeCases
  });
});

// Hearings route - passes safe placeholder data
app.get('/hearings', (req, res) => {
  // Pass safe placeholder data
  const safeUser = { role: 'ADMIN', fullName: 'Admin User' };
  const safeHearings = [];
  return res.render('hearings', { 
    title: 'Hearings', 
    user: safeUser,
    hearings: safeHearings
  });
});

// Documents route - passes safe placeholder data
app.get('/documents', (req, res) => {
  // Pass safe placeholder data
  const safeUser = { role: 'ADMIN', fullName: 'Admin User' };
  const safeDocuments = [];
  return res.render('documents', { 
    title: 'Documents', 
    user: safeUser,
    documents: safeDocuments
  });
});

// Root route - render login page
app.get('/', (req, res) => {
  return res.render('login', { title: 'LexDesk Login' });
});

// Search route
app.get('/search', (req, res) => {
  return res.render('search', { title: 'Search Results' });
});

// Logout route
app.get('/logout', (req, res) => {
  // Client-side: clear localStorage and redirect to login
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

module.exports = app;
