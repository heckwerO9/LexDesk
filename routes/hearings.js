'use strict';

const express = require('express');
const { db, nowIso } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

function caseOptions() {
  return db.prepare('SELECT id, case_number, case_title FROM cases ORDER BY id DESC').all();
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

/** Keeps cases.next_hearing_date in sync with the earliest upcoming hearing. */
function refreshNextHearing(caseId) {
  if (!caseId) return;
  const today = new Date().toISOString().slice(0, 10);
  const row = db.prepare(
    `SELECT MIN(hearing_date) AS next_date FROM hearings
      WHERE case_id = ? AND hearing_date >= ?`
  ).get(caseId, today);
  db.prepare('UPDATE cases SET next_hearing_date = ?, updated_at = ? WHERE id = ?')
    .run(row && row.next_date ? row.next_date : null, nowIso(), caseId);
}

router.get('/hearings', requireAuth, (req, res) => {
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

  res.render('hearings', {
    title: 'Hearings',
    hearings: db.prepare(sql).all(...params),
    scope,
    today
  });
});

router.get('/hearings/new', requireAuth, (req, res) => {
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

router.post('/hearings', requireAuth, (req, res) => {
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

  const info = db.prepare(
    `INSERT INTO hearings (case_id, hearing_date, hearing_time, court_room, judge, purpose, notes, outcome, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(
    form.case_id, form.hearing_date, form.hearing_time, form.court_room, form.judge,
    form.purpose, form.notes, form.outcome, nowIso()
  );

  refreshNextHearing(form.case_id);
  req.flash('success', 'Hearing scheduled successfully.');
  res.redirect(`/hearings?highlight=${Number(info.lastInsertRowid)}`);
});

router.get('/hearings/:id/edit', requireAuth, (req, res, next) => {
  const hearingRow = db.prepare('SELECT * FROM hearings WHERE id = ?').get(req.params.id);
  if (!hearingRow) return next();
  res.render('hearing-form', {
    title: 'Edit Hearing',
    mode: 'edit',
    hearingRow,
    cases: caseOptions(),
    errors: []
  });
});

router.post('/hearings/:id', requireAuth, (req, res, next) => {
  const existing = db.prepare('SELECT * FROM hearings WHERE id = ?').get(req.params.id);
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

  db.prepare(
    `UPDATE hearings SET case_id = ?, hearing_date = ?, hearing_time = ?, court_room = ?,
            judge = ?, purpose = ?, notes = ?, outcome = ? WHERE id = ?`
  ).run(
    form.case_id, form.hearing_date, form.hearing_time, form.court_room, form.judge,
    form.purpose, form.notes, form.outcome, existing.id
  );

  refreshNextHearing(existing.case_id);
  refreshNextHearing(form.case_id);
  req.flash('success', 'Hearing updated.');
  res.redirect('/hearings');
});

router.post('/hearings/:id/delete', requireAuth, (req, res) => {
  const existing = db.prepare('SELECT * FROM hearings WHERE id = ?').get(req.params.id);
  if (!existing) {
    req.flash('error', 'Hearing not found.');
    return res.redirect('/hearings');
  }
  db.prepare('DELETE FROM hearings WHERE id = ?').run(existing.id);
  refreshNextHearing(existing.case_id);
  req.flash('success', 'Hearing deleted.');
  res.redirect('/hearings');
});

module.exports = router;
