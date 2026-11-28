'use strict';

/**
 * Database module - supports both Turso libSQL (for Vercel) and local node:sqlite.
 * When DATABASE_URL and TURSO_AUTH_TOKEN env vars are set, uses Turso's hosted SQLite.
 * Otherwise, falls back to local node:sqlite for local development with npm start.
 */

let db = null;
let initialized = false;
let useTurso = false;

async function initDB() {
  if (initialized) return;
  
  const databaseUrl = process.env.DATABASE_URL;
  const authToken = process.env.TURSO_AUTH_TOKEN;
  
  if (databaseUrl && authToken) {
    try {
      const { createClient } = require('@libsql/client');
      db = createClient({ url: databaseUrl, authToken });
      
      // Verify connection
      await db.execute('SELECT 1');
      useTurso = true;
      initialized = true;
      console.log('Connected to Turso libSQL database');
      return;
    } catch (err) {
      console.warn('Failed to connect to Turso, falling back to local SQLite', err.message);
    }
  }
  
  // Fall back to local node:sqlite
  try {
    const { DatabaseSync } = require('node:sqlite');
    const path = require('path');
    const fs = require('fs');
    const DATA_DIR = path.join(__dirname, 'data');
    const UPLOAD_DIR = path.join(__dirname, 'uploads');
    fs.mkdirSync(DATA_DIR, { recursive: true });
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
    
    db = new DatabaseSync(path.join(DATA_DIR, 'legalcase.db'));
    db.exec('PRAGMA journal_mode = WAL;');
    db.exec('PRAGMA foreign_keys = ON;');
    useTurso = false;
    initialized = true;
    console.log('Using local SQLite database');
  } catch (err) {
    console.error('Failed to initialize any database', err);
    throw err;
  }
}

async function execute(sql, params = []) {
  if (!db) await initDB();
  
  if (db && db.execute) {
    // Turso libSQL client
    return await db.execute(sql, params);
  } else {
    // Local node:sqlite - use prepared statements with params
    if (!db) throw new Error('Database not initialized');
    
    const statement = db.prepare(sql);
    try {
      const result = statement.all(...params);
      return { success: true, rows: result };
    } catch (e) {
      return { success: false, error: e.message, rows: [] };
    }
  }
}

async function prepare(sql) {
  if (!db) await initDB();
  
  if (db && db.execute) {
    // Turso libSQL - return an object with async methods
    return {
      async run(params = []) {
        await db.execute(sql, params);
      },
      async all(params = []) {
        const result = await db.execute(sql, params);
        return result.rows || [];
      },
      async get(params = []) {
        const result = await db.execute(sql, params);
        return result.rows && result.rows.length > 0 ? result.rows[0] : null;
      }
    };
  } else {
    // Local node:sqlite - create a statement object with methods wrapped in promises
    const statement = db.prepare(sql);
    return {
      async run(params = []) {
        try {
          statement.run(...params);
          return { success: true };
        } catch (e) {
          return { success: false, error: e.message };
        }
      },
      async all(params = []) {
        try {
          return statement.all(...params);
        } catch (e) {
          console.warn('prepare().all error with params, falling back', e.message);
          try { return statement.all(); } catch(e2) { return []; }
        }
      },
      async get(params = []) {
        try {
          return statement.get(...params);
        } catch (e) {
          console.warn('prepare().get error with params, falling back', e.message);
          try { return statement.get(); } catch(e2) { return null; }
        }
      }
    };
  }
}

async function exec(sql) {
  if (!db) await initDB();
  
  if (db && db.execute) {
    await db.execute(sql);
    return { success: true };
  } else {
    try {
      db.exec(sql);
      return { success: true };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }
}

async function run(sql, params = []) {
  return await execute(sql, params);
}

async function getQ(sql, params = []) {
  return await prepare(sql).get(params);
}

async function allQ(sql, params = []) {
  return await prepare(sql).all(params);
}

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

async function setupSchema() {
  if (!db) await initDB();
  
  if (useTurso) {
    // Turso libSQL - statements are executed via db.execute()
    await db.execute(`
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
  } else {
    // Local node:sqlite - use the original schema creation approach
    // We'll just ensure tables exist; the original seed() logic is separate
    try {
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
    } catch (e) {
      console.warn('Schema setup warning (local SQLite)', e.message);
    }
  }
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const nowIso = () => new Date().toISOString();

module.exports = {
  initDB,
  setupSchema,
  execute: execute,
  prepare: prepare,
  run: run,
  get: getQ,
  all: allQ,
  exec: exec,
  hashPassword,
  verifyPassword,
  nowIso
};