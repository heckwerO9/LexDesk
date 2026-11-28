'use strict';

const express = require('express');
const { all: allQ, getQ } = require('../db');
const { requireAuth, requireRole } = require('../middleware');

const router = express.Router();

router.get('/dashboard', requireAuth, async (req, res) => {
  const user = req.session.user;
  const today = new Date().toISOString().slice(0, 10);

  const totalCases = (await allQ('SELECT COUNT(*) AS c FROM cases')).c;
  const activeCases = (await await getQ("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'ACTIVE'")).c;
  const closedCases = (await await getQ("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'CLOSED'")).c;
  const pendingCases = (await await getQ("SELECT COUNT(*) AS c FROM cases WHERE case_status = 'PENDING'")).c;
  const totalClients = (await await getQ('SELECT COUNT(*) AS c FROM clients')).c;
  const totalDocuments = (await await getQ('SELECT COUNT(*) AS c FROM documents')).c;
  const upcomingHearings = (await await getQ('SELECT COUNT(*) AS c FROM hearings WHERE hearing_date >= ?', [today])).c;

  const recentCases = await allQ`
    SELECT c.*, cl.full_name AS client_name
      FROM cases c JOIN clients cl ON cl.id = c.client_id
     ORDER BY c.id DESC LIMIT 6
  `;

  const upcoming = await allQ`
    SELECT h.*, c.case_number, c.case_title
      FROM hearings h JOIN cases c ON c.id = h.case_id
     WHERE h.hearing_date >= ${today}
     ORDER BY h.hearing_date ASC, h.hearing_time ASC LIMIT 6
  `;

  const statusRows = await allQ('SELECT case_status AS status, COUNT(*) AS count FROM cases GROUP BY case_status');
  const statusCounts = { PENDING: 0, ACTIVE: 0, HEARING: 0, CLOSED: 0, DISMISSED: 0 };
  statusRows.forEach((row) => {
    statusCounts[row.status] = Number(row.count);
  });
  const maxStatus = Math.max(1, ...Object.values(statusCounts));

  const monthly = await allQ`
    SELECT SUBSTR(filing_date, 1, 7) AS ym, COUNT(*) AS count
       FROM cases
      WHERE filing_date IS NOT NULL
     GROUP BY ym
     ORDER BY ym DESC LIMIT 6
  `;
const reversedMonthly = monthly.reverse();
const maxMonthly = Math.max(1, ...reversedMonthly.map((m) => Number(m.count)));

  let myCases = null;
  if (user.role === 'ADVOCATE') {
    myCases = (await await getQ('SELECT COUNT(*) AS c FROM cases WHERE assigned_advocate = ?', [user.fullName])).c;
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