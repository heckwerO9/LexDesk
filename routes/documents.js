'use strict';

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { db, nowIso, UPLOAD_DIR } = require('../db');
const { requireAuth } = require('../middleware');

const router = express.Router();

const ALLOWED_EXTENSIONS = ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.jpg', '.jpeg', '.png', '.xls', '.xlsx'];

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (!ALLOWED_EXTENSIONS.includes(ext)) {
      return cb(new Error(`File type ${ext || '(none)'} is not allowed.`));
    }
    cb(null, true);
  }
});

function caseOptions() {
  return db.prepare('SELECT id, case_number, case_title FROM cases ORDER BY id DESC').all();
}

router.get('/documents', requireAuth, (req, res) => {
  const caseId = Number(req.query.case_id) || null;
  let sql = `SELECT d.*, c.case_number, c.case_title
               FROM documents d LEFT JOIN cases c ON c.id = d.case_id`;
  const params = [];
  if (caseId) {
    sql += ' WHERE d.case_id = ?';
    params.push(caseId);
  }
  sql += ' ORDER BY d.id DESC';

  res.render('documents', {
    title: 'Documents',
    documents: db.prepare(sql).all(...params),
    cases: caseOptions(),
    caseId
  });
});

router.post('/documents/upload', requireAuth, (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      req.flash('error', err.message || 'Upload failed.');
      return res.redirect('/documents');
    }
    if (!req.file) {
      req.flash('error', 'Please choose a file to upload.');
      return res.redirect('/documents');
    }

    const caseId = Number(req.body.case_id) || null;
    if (!caseId) {
      fs.unlink(req.file.path, () => {});
      req.flash('error', 'Please select the case this document belongs to.');
      return res.redirect('/documents');
    }

    db.prepare(
      `INSERT INTO documents (case_id, original_name, stored_name, mime_type, file_size, uploaded_by, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      caseId,
      req.file.originalname,
      req.file.filename,
      req.file.mimetype,
      req.file.size,
      req.session.user.username,
      nowIso()
    );

    req.flash('success', `Document "${req.file.originalname}" uploaded.`);
    res.redirect('/documents');
  });
});

router.get('/documents/:id/download', requireAuth, (req, res, next) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!doc) return next();

  const filePath = path.join(UPLOAD_DIR, doc.stored_name);
  if (!fs.existsSync(filePath)) {
    req.flash('error', 'The stored file could not be found on disk.');
    return res.redirect('/documents');
  }
  res.download(filePath, doc.original_name);
});

router.post('/documents/:id/delete', requireAuth, (req, res) => {
  const doc = db.prepare('SELECT * FROM documents WHERE id = ?').get(req.params.id);
  if (!doc) {
    req.flash('error', 'Document not found.');
    return res.redirect('/documents');
  }
  const filePath = path.join(UPLOAD_DIR, doc.stored_name);
  fs.unlink(filePath, () => {});
  db.prepare('DELETE FROM documents WHERE id = ?').run(doc.id);
  req.flash('success', `Document "${doc.original_name}" deleted.`);
  res.redirect('/documents');
});

module.exports = router;
