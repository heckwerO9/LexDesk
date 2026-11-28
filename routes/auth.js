'use strict';

const express = require('express');
const { verifyPassword, nowIso } = require('../db');
const crypto = require('crypto');

const router = express.Router();

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard');
  const notice = req.query.logout ? 'You have been signed out successfully.' : null;
  res.render('login', { title: 'Sign in', error: null, notice });
});

router.post('/login', async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const fail = () =>
    res.status(401).render('login', {
      title: 'Sign in',
      error: 'Invalid username or password. Please try again.',
      notice: null
    });

  if (!username || !password) return fail();

  const user = await getQ('SELECT * FROM users WHERE username = ?', [username]);
  if (!user || !verifyPassword(password, user.password_salt, user.password_hash)) return fail();
  if (!user.enabled) {
    return res.status(403).render('login', {
      title: 'Sign in',
      error: 'This account has been disabled.',
      notice: null
    });
  }

  const sessionUser = {
    id: user.id,
    username: user.username,
    fullName: user.full_name,
    role: user.role
  };

  req.session.regenerate(async (err) => {
    if (err) return fail();
    req.session.user = sessionUser;
    const returnTo = req.session.returnTo;
    delete req.session.returnTo;
    req.flash('success', `Welcome back, ${user.full_name}.`);
    res.redirect(returnTo && returnTo.startsWith('/') ? returnTo : '/dashboard');
  });
});

router.post('/logout', (req, res) => {
  req.session.destroy(() => {
    res.clearCookie('connect.sid');
    res.redirect('/login?logout=1');
  });
});

module.exports = router;