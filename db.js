'use strict';

/**
 * SQLite persistence layer built on Node's built-in `node:sqlite` module.
 * No native compilation and no external database server required.
 */

const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, 'data');
const UPLOAD_DIR = path.join(__dirname, 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const db = new DatabaseSync(path.join(DATA_DIR, 'legalcase.db'));
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

/* ------------------------------------------------------------------ */
/* Password hashing (scrypt, no external dependency)                   */
/* ------------------------------------------------------------------ */

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  try {
    const candidate = crypto.scryptSync(String(password), salt, 64);
    const stored = Buffer.from(hash, 'hex');
    return stored.length === candidate.length && crypto.timingSafeEqual(stored, candidate);
  } catch {
    return false;
  }
}

/* ------------------------------------------------------------------ */
/* Schema                                                              */
/* ------------------------------------------------------------------ */

db.exec(`
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  password_salt TEXT NOT NULL,
  role          TEXT NOT NULL CHECK (role IN ('ADMIN','ADVOCATE','STAFF')),
  full_name     TEXT NOT NULL,
  enabled       INTEGER NOT NULL DEFAULT 1,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name   TEXT NOT NULL,
  email       TEXT,
  phone       TEXT,
  address     TEXT,
  client_type TEXT NOT NULL DEFAULT 'Individual',
  notes       TEXT,
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS cases (
  id                INTEGER PRIMARY KEY AUTOINCREMENT,
  case_number       TEXT NOT NULL UNIQUE,
  case_title        TEXT NOT NULL,
  case_type         TEXT NOT NULL,
  client_id         INTEGER NOT NULL REFERENCES clients(id),
  opponent_name     TEXT,
  court_name        TEXT,
  judge_name        TEXT,
  assigned_advocate TEXT,
  filing_date       TEXT NOT NULL,
  next_hearing_date TEXT,
  case_status       TEXT NOT NULL DEFAULT 'PENDING'
                    CHECK (case_status IN ('PENDING','ACTIVE','HEARING','CLOSED','DISMISSED')),
  description       TEXT,
  created_at        TEXT NOT NULL,
  updated_at        TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hearings (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  case_id      INTEGER NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  hearing_date TEXT NOT NULL,
  hearing_time TEXT,
  court_room   TEXT,
  judge        TEXT,
  purpose      TEXT,
  notes        TEXT,
  outcome      TEXT,
  created_at   TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  case_id       INTEGER REFERENCES cases(id) ON DELETE SET NULL,
  original_name TEXT NOT NULL,
  stored_name   TEXT NOT NULL,
  mime_type     TEXT,
  file_size     INTEGER NOT NULL DEFAULT 0,
  uploaded_by   TEXT,
  uploaded_at   TEXT NOT NULL
);
`);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const nowIso = () => new Date().toISOString();

function insertUser(username, password, role, fullName) {
  const { salt, hash } = hashPassword(password);
  db.prepare(
    `INSERT INTO users (username, password_hash, password_salt, role, full_name, enabled, created_at)
     VALUES (?, ?, ?, ?, ?, 1, ?)`
  ).run(username, hash, salt, role, fullName, nowIso());
}

/**
 * Generates the next case number for the current year, e.g. CASE-2026-0013.
 */
function nextCaseNumber(year = new Date().getFullYear()) {
  const prefix = `CASE-${year}-`;
  const row = db
    .prepare(
      `SELECT MAX(CAST(SUBSTR(case_number, ?) AS INTEGER)) AS maxSeq
         FROM cases WHERE case_number LIKE ?`
    )
    .get(prefix.length + 1, `${prefix}%`);
  const next = (row && row.maxSeq ? Number(row.maxSeq) : 0) + 1;
  return prefix + String(next).padStart(4, '0');
}

/* ------------------------------------------------------------------ */
/* Seed data (only when the database is empty)                         */
/* ------------------------------------------------------------------ */

function seed() {
  const userCount = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (Number(userCount) > 0) return;

  db.exec('BEGIN');
  try {
    insertUser('admin', 'admin123', 'ADMIN', 'System Administrator');
    insertUser('advocate', 'advocate123', 'ADVOCATE', 'Adv. Sarah Mitchell');
    insertUser('staff', 'staff123', 'STAFF', 'James Carter');

    const clients = [
      ['Robert Anderson', 'robert.anderson@example.com', '555-0101', '12 Oak Street, Springfield', 'Individual', 'Long-standing client, prefers email contact.'],
      ['TechNova Solutions Ltd', 'legal@technova.example.com', '555-0102', '400 Innovation Drive, Springfield', 'Corporate', 'Technology company, contract disputes.'],
      ['Maria Gonzalez', 'maria.gonzalez@example.com', '555-0103', '88 Maple Avenue, Shelbyville', 'Individual', 'Family law matter.'],
      ['Greenfield Estates LLC', 'contact@greenfield.example.com', '555-0104', '15 Commerce Park, Capital City', 'Corporate', 'Real-estate developer.'],
      ['David Chen', 'david.chen@example.com', '555-0105', '230 Pine Road, Springfield', 'Individual', 'Employment dispute.'],
      ['Harborview Hospital', 'legal@harborview.example.com', '555-0106', '7 Bayfront Way, Ogdenville', 'Corporate', 'Healthcare provider, compliance matters.'],
      ['Emily Thompson', 'emily.thompson@example.com', '555-0107', '54 Cedar Lane, Shelbyville', 'Individual', 'Personal injury claim.'],
      ['Northgate Construction', 'info@northgate.example.com', '555-0108', '900 Industrial Blvd, Capital City', 'Corporate', 'Construction contract litigation.'],
      ['Ava Robinson', 'ava.robinson@example.com', '555-0109', '31 Willow Court, Springfield', 'Individual', 'New intake, no active cases yet.'],
      ['Liam Patel', 'liam.patel@example.com', '555-0110', '76 Birch Street, Ogdenville', 'Individual', 'Estate planning consultation.']
    ];
    const insClient = db.prepare(
      `INSERT INTO clients (full_name, email, phone, address, client_type, notes, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );
    clients.forEach((c) => insClient.run(...c, nowIso()));

    const cases = [
      ['Robert Anderson', 'Anderson v. Springfield Municipality', 'Civil', 'Springfield District Court', 'Hon. Patricia Reynolds', 'Adv. Sarah Mitchell', '2026-01-14', 'ACTIVE', 'Property boundary dispute involving municipal easement.'],
      ['TechNova Solutions Ltd', 'TechNova v. CloudCore Systems', 'Corporate', 'Capital City Commercial Court', 'Hon. Daniel Brooks', 'Adv. Sarah Mitchell', '2026-02-03', 'ACTIVE', 'Breach of software licensing agreement; damages claim.'],
      ['Maria Gonzalez', 'Gonzalez Custody Petition', 'Family', 'Shelbyville Family Court', 'Hon. Linda Marsh', 'Adv. Sarah Mitchell', '2026-02-19', 'HEARING', 'Contested custody and visitation schedule.'],
      ['Greenfield Estates LLC', 'Greenfield Estates Zoning Appeal', 'Property', 'Capital City Administrative Tribunal', 'Hon. Marcus Cole', 'Adv. Sarah Mitchell', '2026-03-08', 'PENDING', 'Appeal against denial of commercial rezoning permit.'],
      ['David Chen', 'Chen v. OmniTech Industries', 'Labor', 'Springfield Employment Tribunal', 'Hon. Alice Nguyen', 'Adv. Sarah Mitchell', '2026-03-27', 'ACTIVE', 'Wrongful termination and unpaid overtime claim.'],
      ['Harborview Hospital', 'Harborview Compliance Review', 'Corporate', 'Ogdenville Superior Court', 'Hon. Robert Fields', 'Adv. Sarah Mitchell', '2026-04-11', 'CLOSED', 'Regulatory compliance review settled with consent order.'],
      ['Emily Thompson', 'Thompson v. Riverside Transit', 'Civil', 'Shelbyville District Court', 'Hon. Patricia Reynolds', 'Adv. Sarah Mitchell', '2026-05-02', 'HEARING', 'Personal injury following transit accident.'],
      ['Northgate Construction', 'Northgate v. City Works Department', 'Corporate', 'Capital City Commercial Court', 'Hon. Daniel Brooks', 'Adv. Sarah Mitchell', '2026-05-23', 'ACTIVE', 'Delay damages under public works contract.'],
      ['Robert Anderson', 'Anderson Estate Probate', 'Family', 'Springfield Probate Court', 'Hon. Linda Marsh', 'Adv. Sarah Mitchell', '2026-06-15', 'PENDING', 'Probate of estate and appointment of executor.'],
      ['TechNova Solutions Ltd', 'TechNova Employee IP Dispute', 'Labor', 'Capital City Employment Tribunal', 'Hon. Alice Nguyen', 'Adv. Sarah Mitchell', '2026-07-04', 'DISMISSED', 'Claim dismissed for lack of jurisdiction.'],
      ['Maria Gonzalez', 'Gonzalez Property Partition', 'Property', 'Shelbyville District Court', 'Hon. Marcus Cole', 'Adv. Sarah Mitchell', '2026-08-19', 'ACTIVE', 'Partition of jointly held family property.'],
      ['Liam Patel', 'Patel Estate Planning Review', 'Family', 'Ogdenville Probate Court', 'Hon. Robert Fields', 'Adv. Sarah Mitchell', '2026-09-09', 'CLOSED', 'Will and trust review completed.'],
      ['Emily Thompson', 'Thompson Insurance Coverage Claim', 'Civil', 'Shelbyville District Court', 'Hon. Patricia Reynolds', 'Adv. Sarah Mitchell', '2026-10-06', 'PENDING', 'Dispute over coverage for medical expenses.'],
      ['Greenfield Estates LLC', 'Greenfield Contractor Arbitration', 'Corporate', 'Capital City Arbitration Centre', 'Hon. Daniel Brooks', 'Adv. Sarah Mitchell', '2026-11-02', 'ACTIVE', 'Arbitration regarding construction defects.']
    ];
    const insCase = db.prepare(
      `INSERT INTO cases (case_number, case_title, case_type, client_id, opponent_name, court_name,
                          judge_name, assigned_advocate, filing_date, next_hearing_date, case_status,
                          description, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const clientIdByName = {};
    db.prepare('SELECT id, full_name FROM clients').all().forEach((row) => {
      clientIdByName[row.full_name] = row.id;
    });

    const today = new Date();
    const upcoming = (days) => {
      const d = new Date(today);
      d.setDate(d.getDate() + days);
      return d.toISOString().slice(0, 10);
    };
    const nextHearingByTitle = {
      'Gonzalez Custody Petition': upcoming(5),
      'Thompson v. Riverside Transit': upcoming(12),
      'Anderson v. Springfield Municipality': upcoming(20),
      'Chen v. OmniTech Industries': upcoming(34),
      'Northgate v. City Works Department': upcoming(48)
    };

    cases.forEach((c, i) => {
      const year = c[6].slice(0, 4);
      const caseNumber = `CASE-${year}-${String(i + 1).padStart(4, '0')}`;
      const title = c[1];
      insCase.run(
        caseNumber,
        title,
        c[2],
        clientIdByName[c[0]],
        title.includes(' v. ') ? title.split(' v. ')[1] : null,
        c[3],
        c[4],
        c[5],
        c[6],
        nextHearingByTitle[title] || null,
        c[7],
        c[8],
        nowIso(),
        nowIso()
      );
    });

    const caseByTitle = {};
    db.prepare('SELECT id, case_title FROM cases').all().forEach((row) => {
      caseByTitle[row.case_title] = row.id;
    });

    const hearings = [
      ['Gonzalez Custody Petition', upcoming(5), '10:00', 'Courtroom 3', 'Hon. Linda Marsh', 'Custody evidence hearing', 'Prepare school records and witness statements.'],
      ['Thompson v. Riverside Transit', upcoming(12), '14:30', 'Courtroom 1', 'Hon. Patricia Reynolds', 'Pre-trial conference', 'Review medical expert report.'],
      ['Anderson v. Springfield Municipality', upcoming(20), '09:15', 'Courtroom 5', 'Hon. Patricia Reynolds', 'Motion hearing', 'File reply brief before the hearing.'],
      ['Chen v. OmniTech Industries', upcoming(34), '11:00', 'Tribunal Room A', 'Hon. Alice Nguyen', 'Final hearing', 'Confirm overtime payroll records.'],
      ['Northgate v. City Works Department', upcoming(48), '15:00', 'Courtroom 2', 'Hon. Daniel Brooks', 'Settlement conference', 'Client authority to settle required.'],
      ['Greenfield Estates Zoning Appeal', upcoming(61), '10:30', 'Tribunal Room B', 'Hon. Marcus Cole', 'Directions hearing', 'Serve updated appeal bundle.'],
      ['Anderson v. Springfield Municipality', '2026-10-22', '09:00', 'Courtroom 5', 'Hon. Patricia Reynolds', 'Case management conference', 'Completed; timetable issued.'],
      ['Harborview Compliance Review', '2026-09-18', '13:30', 'Courtroom 4', 'Hon. Robert Fields', 'Consent order hearing', 'Consent order approved.']
    ];
    const insHearing = db.prepare(
      `INSERT INTO hearings (case_id, hearing_date, hearing_time, court_room, judge, purpose, notes, outcome, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    hearings.forEach((h) => {
      insHearing.run(caseByTitle[h[0]], h[1], h[2], h[3], h[4], h[5], h[6], null, nowIso());
    });

    // A sample document so the documents module is populated on first run.
    const sampleName = 'sample_engagement_letter.txt';
    const samplePath = path.join(UPLOAD_DIR, sampleName);
    const sampleText =
      'ENGAGEMENT LETTER\n\nThis confirms that LexDesk Legal has been retained to represent the client in the matter referenced above.\n';
    fs.writeFileSync(samplePath, sampleText, 'utf8');
    db.prepare(
      `INSERT INTO documents (case_id, original_name, stored_name, mime_type, file_size, uploaded_by, uploaded_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(
      caseByTitle['Anderson v. Springfield Municipality'],
      'Engagement Letter.txt',
      sampleName,
      'text/plain',
      Buffer.byteLength(sampleText),
      'admin',
      nowIso()
    );

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

seed();

module.exports = {
  db,
  hashPassword,
  verifyPassword,
  nextCaseNumber,
  nowIso,
  UPLOAD_DIR,
  DATA_DIR
};
