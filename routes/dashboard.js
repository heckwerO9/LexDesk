'use strict';

const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

router.get('/dashboard', requireAuth, (req, res) => {
  const user = req.session.user;
  const today = new Date().toISOString().slice(0, 10);

  const totalCases = db.prepare('SELECT COUNT(*) AS c FROM cases').get().c;
  const activeCases = db.prepare("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'ACTIVE'").get().c;
  const closedCases = db.prepare("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'CLOSED'").get().c;
  const pendingCases = db.prepare("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'PENDING'").get().c;
  const totalClients = db.prepare('SELECT COUNT(*) AS c FROM clients').get().c;
  const totalDocuments = db.prepare('SELECT COUNT(*) AS c FROM documents').get().c;
  const upcomingHearings = db
    .prepare('SELECT COUNT(*) AS c FROM hearings WHERE hearing_date >= ?')
    .get(today).c;

  const recentCases = db
    .prepare(
      `SELECT c.*, cl.full_name AS client_name
         FROM cases c JOIN clients cl ON cl.id = c.client_id
        ORDER BY c.id DESC LIMIT 6`
    )
    .all();

  const upcoming = db
    .prepare(
      `SELECT h.*, c.case_number, c.case_title
         FROM hearings h JOIN cases c ON c.id = h.case_id
        WHERE h.hearing_date >= ?
        ORDER BY h.hearing_date ASC, h.hearing_time ASC LIMIT 6`
    )
    .all(today);

  const statusRows = db
    .prepare('SELECT case_status AS status, COUNT(*) AS count FROM cases GROUP BY case_status')
    .all();
  const statusCounts = { PENDING: 0, ACTIVE: 0, HEARING: 0, CLOSED: 0, DISMISSED: 0 };
  statusRows.forEach((row) => {
    statusCounts[row.status] = Number(row.count);
  });
  const maxStatus = Math.max(1, ...Object.values(statusCounts));

  const monthly = db
    .prepare(
      `SELECT SUBSTR(filing_date, 1, 7) AS ym, COUNT(*) AS count
         FROM cases
        WHERE filing_date IS NOT NULL
        GROUP BY ym
        ORDER BY ym DESC LIMIT 6`
    )
    .all()
    .reverse();
  const maxMonthly = Math.max(1, ...monthly.map((m) => Number(m.count)));

  let myCases = null;
  if (user.role === 'ADVOCATE') {
    myCases = db
      .prepare('SELECT COUNT(*) AS c FROM cases WHERE assigned_advocate = ?')
      .get(user.fullName).c;
  }

  res.render('dashboard', {
    title: 'Dashboard',
    stats: {
      totalCases: Number(totalCases),
      activeCases: Number(activeCases),
      closedCases: Number(closedCases),
      pendingCases: Number(pendingCases),
      totalClients: Number(totalClients),
      totalDocuments: Number(totalDocuments),
      upcomingHearings: Number(upcomingHearings)
    },
    recentCases,
    upcoming,
    statusCounts,
    maxStatus,
    monthly,
    maxMonthly,
    myCases
  });
});

module.exports = router;
