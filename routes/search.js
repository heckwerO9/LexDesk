'use strict';

const express = require('express');
const { all: allQ, getQ } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

router.get('/search', requireAuth, async (req, res) => {
  const q = String(req.query.q || '').trim();
  let cases = [];
  let clients = [];

  if (q) {
    const like = `%${q}%`;
    cases = await allQ`
      SELECT c.*, cl.full_name AS client_name
        FROM cases c JOIN clients cl ON cl.id = c.client_id
       WHERE c.case_number LIKE ? OR c.case_title LIKE ? OR cl.full_name LIKE ?
             OR c.court_name LIKE ? OR c.assigned_advocate LIKE ?
       ORDER BY c.id DESC LIMIT 50
    `, like, like, like, like, like;

    clients = await allQ`
      SELECT cl.*, (SELECT COUNT(*) FROM cases c WHERE c.client_id = cl.id) AS case_count
         FROM clients cl
        WHERE cl.full_name LIKE ? OR cl.email LIKE ? OR cl.phone LIKE ?
       ORDER BY cl.full_name COLLATE NOCASE ASC LIMIT 50
    `, like, like, like;
  }

  res.render('search', {
    title: 'Search',
    q,
    cases,
    clients,
    totalResults: cases.length + clients.length
  });
});

module.exports = router;