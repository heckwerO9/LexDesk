'use strict';

const express = require('express');
const { all: allQ, getQ } = require('../db');
const { requireAuth, requireRole } = require('../middleware');

const router = express.Router();

const CLIENT_TYPES = ['Individual', 'Corporate', 'Government', 'Non-profit'];

function readForm(body) {
  return {
    full_name: String(body.full_name || '').trim(),
    email: String(body.email || '').trim() || null,
    phone: String(body.phone || '').trim() || null,
    address: String(body.address || '').trim() || null,
    client_type: String(body.client_type || 'Individual').trim(),
    notes: String(body.notes || '').trim() || null
  };
}

function validate(form) {
  const errors = [];
  if (!form.full_name) errors.push('Full name is required.');
  if (!CLIENT_TYPES.includes(form.client_type)) errors.push('Please select a valid client type.');
  if (form.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.push('Please enter a valid email address.');
  }
  return errors;
}

router.get('/clients', requireAuth, async (req, res) => {
  const search = String(req.query.search || '').trim();
  let sql = `SELECT cl.*, (SELECT COUNT(*) FROM cases c WHERE c.client_id = cl.id) AS case_count
               FROM clients cl WHERE 1 = 1`;
  const params = [];
  if (search) {
    sql += ' AND (cl.full_name LIKE ? OR cl.email LIKE ? OR cl.phone LIKE ?)';
    const like = `%${search}%`;
    params.push(like, like, like);
  }
  sql += ' ORDER BY cl.full_name COLLATE NOCASE ASC';

  const rows = await allQ(sql, ...params);
  res.render('clients', {
    title: 'Clients',
    clients: rows,
    search
  });
});

router.get('/clients/new', requireAuth, (req, res) => {
  res.render('client-form', {
    title: 'New Client',
    mode: 'create',
    clientRow: { full_name: '', email: '', phone: '', address: '', client_type: 'Individual', notes: '' },
    types: CLIENT_TYPES,
    errors: []
  });
});

router.post('/clients', requireAuth, async (req, res) => {
  const form = readForm(req.body);
  const errors = validate(form);
  if (errors.length) {
    return res.status(422).render('client-form', {
      title: 'New Client',
      mode: 'create',
      clientRow: form,
      types: CLIENT_TYPES,
      errors
    });
  }

  await executeQ(
    `INSERT INTO clients (full_name, email, phone, address, client_type, notes, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [form.full_name, form.email, form.phone, form.address, form.client_type, form.notes, nowIso()]
  );

  req.flash('success', `Client ${form.full_name} added.`);
  res.redirect(`/clients/${Number(await getQ('SELECT MAX(id) FROM clients'))}`);
});

router.get('/clients/:id/edit', requireAuth, async (req, res, next) => {
  const clientRow = await await getQ('SELECT * FROM clients WHERE id = ?', [req.params.id]);
  if (!clientRow) return next();

  const cases = await allQ(
    'SELECT id, case_number, case_title, case_status FROM cases WHERE client_id = ? ORDER BY id DESC',
    [req.params.id]
  );

  res.render('client-form', {
    title: `Edit ${clientRow.full_name}`,
    mode: 'edit',
    clientRow,
    cases,
    types: CLIENT_TYPES,
    errors: []
  });
});

router.post('/clients/:id', requireAuth, async (req, res, next) => {
  const existing = await await getQ('SELECT * FROM clients WHERE id = ?', [req.params.id]);
  if (!existing) return next();

  const form = readForm(req.body);
  const errors = validate(form);
  if (errors.length) {
    return res.status(422).render('client-form', {
      title: `Edit ${existing.full_name}`,
      mode: 'edit',
      clientRow: { ...form, id: existing.id },
      types: CLIENT_TYPES,
      errors
    });
  }

  await executeQ(
    `UPDATE clients SET full_name = ?, email = ?, phone = ?, address = ?, client_type = ?, notes = ? WHERE id = ?`,
    [form.full_name, form.email, form.phone, form.address, form.client_type, form.notes, existing.id]
  );

  req.flash('success', `Client ${form.full_name} updated.`);
  res.redirect('/clients');
});

router.post('/clients/:id/delete', requireRole('ADMIN'), async (req, res) => {
  const existing = await await getQ('SELECT * FROM clients WHERE id = ?', [req.params.id]);
  if (!existing) {
    req.flash('error', 'Client not found.');
    return res.redirect('/clients');
  }

  const caseCount = (await await getQ('SELECT COUNT(*) AS c FROM cases WHERE client_id = ?', [existing.id])).c;
  if (Number(caseCount) > 0) {
    req.flash('error', `Cannot delete ${existing.full_name}: ${caseCount} case(s) still reference this client.`);
    return res.redirect('/clients');
  }

  await executeQ('DELETE FROM clients WHERE id = ?', [existing.id]);
  req.flash('success', `Client ${existing.full_name} deleted.`);
  res.redirect('/clients');
});

module.exports = router;