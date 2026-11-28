'use strict';

const express = require('express');
const { all: allQ, getQ, execute: executeQ } = require('../db');
const { requireAuth, requireRole } = require('../middleware');

const router = express.Router();

const CASE_TYPES = ['Civil', 'Criminal', 'Family', 'Corporate', 'Property', 'Labor', 'Other'];
const CASE_STATUSES = ['PENDING', 'ACTIVE', 'HEARING', 'CLOSED', 'DISMISSED'];

function clients() {
  return allQ('SELECT id, full_name FROM clients ORDER BY full_name').all;
}

function readForm(body) {
  return {
    case_number: String(body.case_number || '').trim(),
    case_title: String(body.case_title || '').trim(),
    case_type: String(body.case_type || 'Civil').trim(),
    client_id: Number(body.client_id) || null,
    opponent_name: String(body.opponent_name || '').trim() || null,
    court_name: String(body.court_name || '').trim() || null,
    judge_name: String(body.judge_name || '').trim() || null,
    assigned_advocate: String(body.assigned_advocate || '').trim() || null,
    filing_date: String(body.filing_date || '').trim(),
    next_hearing_date: String(body.next_hearing_date || '').trim() || null,
    case_status: String(body.case_status || 'PENDING').trim(),
    description: String(body.description || '').trim() || null
  };
}

function validate(form) {
  const errors = [];
  if (!form.case_title) errors.push('Case title is required.');
  if (!form.client_id) errors.push('Please select a client.');
  if (!CASE_TYPES.includes(form.case_type)) errors.push('Please select a valid case type.');
  if (!CASE_STATUSES.includes(form.case_status)) errors.push('Please select a valid status.');
  if (!form.filing_date) errors.push('Filing date is required.');
  return errors;
}

router.get('/cases', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  const status = String(req.query.status || '').trim();

  let sql = `SELECT c.*, cl.full_name AS client_name
               FROM cases c JOIN clients cl ON cl.id = c.client_id
              WHERE 1 = 1`;
  const params = [];
  if (search) {
    sql += ` AND (c.case_number LIKE ? OR c.case_title LIKE ? OR cl.full_name LIKE ?
                  OR c.court_name LIKE ? OR c.assigned_advocate LIKE ?)`;
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }
  if (status && CASE_STATUSES.includes(status)) {
    sql += ' AND c.case_status = ?';
    params.push(status);
  }
  sql += ' ORDER BY c.id DESC';

  const rows = await allQ(sql, ...params);
  res.render('cases', {
    title: 'Cases',
    cases: rows,
    search,
    status,
    statuses: CASE_STATUSES,
    counts: {
      total: (await allQ('SELECT COUNT(*) AS c FROM cases')).c
    }
  });
});

router.get('/cases/new', requireAuth, async (req, res) => {
  const clientsList = await clients();
  res.render('case-form', {
    title: 'New Case',
    mode: 'create',
    caseRow: {
      case_number: null,
      case_title: '',
      case_type: 'Civil',
      client_id: null,
      opponent_name: '',
      court_name: '',
      judge_name: '',
      assigned_advocate: req.session.user.role === 'ADVOCATE' ? req.session.user.fullName : '',
      filing_date: new Date().toISOString().slice(0, 10),
      next_hearing_date: '',
      case_status: 'PENDING',
      description: ''
    },
    clients: clientsList,
    types: CASE_TYPES,
    statuses: CASE_STATUSES,
    errors: []
  });
});

router.post('/cases', requireAuth, async (req, res) => {
  const form = readForm(req.body);
  const errors = validate(form);

  if (!form.case_number) {
    // Generate case number: CASE-YEAR-XXXX
    const year = new Date().getFullYear();
    const prefix = `CASE-${year}-`;
    const last = await allQ(`SELECT MAX(CAST(SUBSTR(case_number, ?) AS INTEGER)) AS maxSeq FROM cases WHERE case_number LIKE ?`, [prefix.length + 1, `${prefix}%`]);
    const next = (last && last.maxSeq ? Number(last.maxSeq) : 0) + 1;
    form.case_number = prefix + String(next).padStart(4, '0');
  }

  const exists = await allQ('SELECT id FROM cases WHERE case_number = ?', [form.case_number]);
  if (exists.length) errors.push(`Case number ${form.case_number} is already in use.`);

  if (errors.length) {
    const clientsList = await clients();
    return res.status(422).render('case-form', {
      title: 'New Case',
      mode: 'create',
      caseRow: form,
      clients: clientsList,
      types: CASE_TYPES,
      statuses: CASE_STATUSES,
      errors
    });
  }

  await executeQ(`
    INSERT INTO cases (case_number, case_title, case_type, client_id, opponent_name, court_name,
                        judge_name, assigned_advocate, filing_date, next_hearing_date, case_status,
                        description, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    form.case_number, form.case_title, form.case_type, form.client_id, form.opponent_name,
    form.court_name, form.judge_name, form.assigned_advocate, form.filing_date,
    form.next_hearing_date, form.case_status, form.description, nowIso(), nowIso()
  ]);

  req.flash('success', `Case ${form.case_number} created successfully.`);
  res.redirect('/cases');
});

router.get('/cases/:id', requireAuth, async (req, res, next) => {
  const caseRow = await await getQ(`SELECT c.*, cl.full_name AS client_name, cl.email AS client_email,
            cl.phone AS client_phone, cl.address AS client_address
       FROM cases c JOIN clients cl ON cl.id = c.client_id
      WHERE c.id = ?`, [req.params.id]);
  if (!caseRow) return next();

  const hearings = await allQ('SELECT * FROM hearings WHERE case_id = ? ORDER BY hearing_date DESC, hearing_time DESC', [req.params.id]);
  const documents = await allQ('SELECT * FROM documents WHERE case_id = ? ORDER BY id DESC', [req.params.id]);

  res.render('case-detail', { title: caseRow.case_number, caseRow, hearings, documents });
});

router.get('/cases/:id/edit', requireAuth, async (req, res, next) => {
  const caseRow = await await getQ('SELECT * FROM cases WHERE id = ?', [req.params.id]);
  if (!caseRow) return next();
  const clientsList = await clients();
  res.render('case-form', {
    title: `Edit ${caseRow.case_number}`,
    mode: 'edit',
    caseRow,
    clients: clientsList,
    types: CASE_TYPES,
    statuses: CASE_STATUSES,
    errors: []
  });
});

router.post('/cases/:id', requireAuth, async (req, res, next) => {
  const existing = await await getQ('SELECT * FROM cases WHERE id = ?', [req.params.id]);
  if (!existing) return next();

  const form = readForm(req.body);
  form.case_number = existing.case_number;
  const errors = validate(form);

  if (errors.length) {
    const clientsList = await clients();
    return res.status(422).render('case-form', {
      title: `Edit ${existing.case_number}`,
      mode: 'edit',
      caseRow: { ...form, id: existing.id },
      clients: clientsList,
      types: CASE_TYPES,
      statuses: CASE_STATUSES,
      errors
    });
  }

  await executeQ(`
    UPDATE cases SET case_title = ?, case_type = ?, client_id = ?, opponent_name = ?,
            court_name = ?, judge_name = ?, assigned_advocate = ?, filing_date = ?,
            next_hearing_date = ?, case_status = ?, description = ?, updated_at = ?
      WHERE id = ?
  `, [
    form.case_title, form.case_type, form.client_id, form.opponent_name, form.court_name,
    form.judge_name, form.assigned_advocate, form.filing_date, form.next_hearing_date,
    form.case_status, form.description, existing.id
  ]);

  req.flash('success', `Case ${existing.case_number} updated.`);
  res.redirect(`/cases/${existing.id}`);
});

router.post('/cases/:id/delete', requireRole('ADMIN'), async (req, res) => {
  const existing = await await getQ('SELECT * FROM cases WHERE id = ?', [req.params.id]);
  if (!existing) {
    req.flash('error', 'Case not found.');
    return res.redirect('/cases');
  }
  await executeQ('DELETE FROM cases WHERE id = ?', [existing.id]);
  req.flash('success', `Case ${existing.case_number} deleted.`);
  res.redirect('/cases');
});

module.exports = router;