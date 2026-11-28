'use strict';

const express = require('express');
const { all: allQ, getQ, execute: executeQ } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

function caseOptions() {
  return allQ('SELECT id, case_number, case_title FROM cases ORDER BY id DESC').all;
}

function readForm(body) {
  return {
    case_id: Number(body.case_id) || null,
    hearing_date: String(body.hearing_date || '').trim(),
    hearing_time: String(body.hearing_time || '').trim() || null,
    court_room: String(body.court_room || '').trim() || null,
    judge: String(body.judge || '').trim() || null,
    purpose: String(body.purpose || '').trim() || null,
    notes: String(body.notes || '').trim() || null,
    outcome: String(body.outcome || '').trim() || null
  };
}

function validate(form) {
  const errors = [];
  if (!form.case_id) errors.push('Please select a case.');
  if (!form.hearing_date) errors.push('Hearing date is required.');
  if (form.hearing_time && !/^([01]\d|2[0-3]):[0-5]\d$/.test(form.hearing_time)) {
    errors.push('Hearing time must use HH:mm format.');
  }
  return errors;
}

router.get('/hearings', requireAuth, async (req, res) => {
  const scope = req.query.scope === 'all' ? 'all' : 'upcoming';
  const today = new Date().toISOString().slice(0, 10);

  let sql = `SELECT h.*, c.case_number, c.case_title, c.court_name AS case_court
               FROM hearings h JOIN cases c ON c.id = h.case_id`;
  const params = [];
  if (scope === 'upcoming') {
    sql += ' WHERE h.hearing_date >= ?';
    params.push(today);
  }
  sql += ' ORDER BY h.hearing_date ' + (scope === 'upcoming' ? 'ASC' : 'DESC') + ', h.hearing_time ASC';

  const rows = await allQ(sql, ...params);
  res.render('hearings', {
    title: 'Hearings',
    hearings: rows,
    scope,
    today
  });
});

router.get('/hearings/new', requireAuth, async (req, res) => {
  const casesList = caseOptions();
  res.render('hearing-form', {
    title: 'Schedule Hearing',
    mode: 'create',
    hearingRow: {
      case_id: Number(req.query.case_id) || null,
      hearing_date: new Date().toISOString().slice(0, 10),
      hearing_time: '10:00',
      court_room: '',
      judge: '',
      purpose: '',
      notes: '',
      outcome: ''
    },
    cases: caseOptions(),
    errors: []
  });
});

router.post('/hearings', requireAuth, async (req, res) => {
  const form = readForm(req.body);
  const errors = validate(form);

  if (errors.length) {
    return res.status(422).render('hearing-form', {
      title: 'Schedule Hearing',
      mode: 'create',
      hearingRow: form,
      cases: caseOptions(),
      errors
    });
  }

  await executeQ(
    `INSERT INTO hearings (case_id, hearing_date, hearing_time, court_room, judge, purpose, notes, outcome, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [form.case_id, form.hearing_date, form.hearing_time, form.court_room, form.judge,
     form.purpose, form.notes, form.outcome, nowIso()]
  );

  req.flash('success', 'Hearing scheduled successfully.');
  res.redirect('/hearings');
});

router.get('/hearings/:id/edit', requireAuth, async (req, res, next) => {
  const hearingRow = await await getQ('SELECT * FROM hearings WHERE id = ?', [req.params.id]);
  if (!hearingRow) return next();
  res.render('hearing-form', {
    title: 'Edit Hearing',
    mode: 'edit',
    hearingRow,
    cases: caseOptions(),
    errors: []
  });
});

router.post('/hearings/:id', requireAuth, async (req, res, next) => {
  const existing = await await getQ('SELECT * FROM hearings WHERE id = ?', [req.params.id]);
  if (!existing) return next();

  const form = readForm(req.body);
  const errors = validate(form);
  if (errors.length) {
    return res.status(422).render('hearing-form', {
      title: 'Edit Hearing',
      mode: 'edit',
      hearingRow: { ...form, id: existing.id },
      cases: caseOptions(),
      errors
    });
  }

  await executeQ(
    `UPDATE hearings SET case_id = ?, hearing_date = ?, hearing_time = ?, court_room = ?,
            judge = ?, purpose = ?, notes = ?, outcome = ? WHERE id = ?`,
    [form.case_id, form.hearing_date, form.hearing_time, form.court_room, form.judge,
     form.purpose, form.notes, form.outcome, existing.id]
  );

  req.flash('success', 'Hearing updated.');
  res.redirect('/hearings');
});

router.post('/hearings/:id/delete', requireAuth, async (req, res) => {
  const existing = await await getQ('SELECT * FROM hearings WHERE id = ?', [req.params.id]);
  if (!existing) {
    req.flash('error', 'Hearing not found.');
    return res.redirect('/hearings');
  }
  await executeQ('DELETE FROM hearings WHERE id = ?', [existing.id]);
  req.flash('success', 'Hearing deleted.');
  res.redirect('/hearings');
});

module.exports = router;