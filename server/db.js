const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { Database } = require('node-sqlite3-wasm');
const bcrypt = require('bcryptjs');

const { ROLES } = require('../shared/constants.json');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, 'data');
const DB_PATH = process.env.DB_PATH || path.join(DATA_DIR, 'workpulse.db');

fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(DB_PATH);

db.run('PRAGMA foreign_keys = ON');
db.run('PRAGMA journal_mode = WAL');

/* ------------------------------------------------------------------ */
/* Schema                                                              */
/* ------------------------------------------------------------------ */

db.exec(`
  CREATE TABLE IF NOT EXISTS organizations (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL COLLATE NOCASE,
    industry    TEXT NOT NULL,
    size        TEXT NOT NULL,
    website     TEXT NOT NULL DEFAULT '',
    location    TEXT NOT NULL DEFAULT '',
    created_at  TEXT NOT NULL
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_org_name ON organizations (name COLLATE NOCASE);

  CREATE TABLE IF NOT EXISTS users (
    id                  TEXT PRIMARY KEY,
    org_id              TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    username            TEXT NOT NULL COLLATE NOCASE,
    password_hash       TEXT NOT NULL,
    role                TEXT NOT NULL CHECK (role IN ('admin', 'manager', 'employee')),
    name                TEXT NOT NULL,
    email               TEXT NOT NULL DEFAULT '',
    employee_id         TEXT NOT NULL DEFAULT '',
    department          TEXT NOT NULL DEFAULT '',
    manager_id          TEXT REFERENCES users (id) ON DELETE SET NULL,
    created_by          TEXT REFERENCES users (id) ON DELETE SET NULL,
    created_at          TEXT NOT NULL,
    password_updated_at TEXT,
    -- Bumped on password change so previously issued tokens stop validating.
    token_version       INTEGER NOT NULL DEFAULT 0
  );

  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_username ON users (username COLLATE NOCASE);
  CREATE INDEX IF NOT EXISTS idx_users_org ON users (org_id);
  CREATE INDEX IF NOT EXISTS idx_users_manager ON users (manager_id);

  -- Employee IDs are unique per organisation, ignoring blanks (admins/managers).
  CREATE UNIQUE INDEX IF NOT EXISTS idx_users_employee_id
    ON users (org_id, employee_id COLLATE NOCASE)
    WHERE employee_id <> '';

  CREATE TABLE IF NOT EXISTS submissions (
    id                 TEXT PRIMARY KEY,
    org_id             TEXT NOT NULL REFERENCES organizations (id) ON DELETE CASCADE,
    employee_id        TEXT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
    manager_id         TEXT REFERENCES users (id) ON DELETE SET NULL,
    employee_name      TEXT NOT NULL,
    employee_id_number TEXT NOT NULL DEFAULT '',
    department         TEXT NOT NULL,
    work_description   TEXT NOT NULL,
    tasks_completed    TEXT NOT NULL DEFAULT '[]',
    additional_notes   TEXT NOT NULL DEFAULT '',
    submitted_at       TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_submissions_org ON submissions (org_id, submitted_at DESC);
  CREATE INDEX IF NOT EXISTS idx_submissions_manager ON submissions (manager_id);
  CREATE INDEX IF NOT EXISTS idx_submissions_employee ON submissions (employee_id);
`);

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const newId = () => crypto.randomUUID();
const now = () => new Date().toISOString();

/** Run `fn` inside a transaction, rolling back if it throws. */
const transaction = (fn) => {
  db.run('BEGIN');
  try {
    const result = fn();
    db.run('COMMIT');
    return result;
  } catch (error) {
    db.run('ROLLBACK');
    throw error;
  }
};

/** Strip secrets before a user row ever leaves the server. */
const publicUser = (row) => {
  if (!row) return null;
  return {
    id: row.id,
    orgId: row.org_id,
    username: row.username,
    role: row.role,
    name: row.name,
    email: row.email,
    employeeId: row.employee_id,
    department: row.department,
    managerId: row.manager_id,
    createdAt: row.created_at
  };
};

const publicOrganization = (row) =>
  row && {
    id: row.id,
    name: row.name,
    industry: row.industry,
    size: row.size,
    website: row.website,
    location: row.location,
    createdAt: row.created_at
  };

const publicSubmission = (row) => ({
  id: row.id,
  orgId: row.org_id,
  employeeId: row.employee_id,
  managerId: row.manager_id,
  employeeName: row.employee_name,
  employeeIdNumber: row.employee_id_number,
  department: row.department,
  workDescription: row.work_description,
  tasksCompleted: JSON.parse(row.tasks_completed || '[]'),
  additionalNotes: row.additional_notes,
  submittedAt: row.submitted_at
});

/* ------------------------------------------------------------------ */
/* Demo seed                                                           */
/* ------------------------------------------------------------------ */

const DEMO_ORG_ID = 'org-demo-northwind';

/**
 * Seeds a demo organisation on an empty database so the app is explorable
 * immediately. Skipped entirely once any organisation exists.
 */
const seedDemoData = () => {
  const existing = db.get('SELECT COUNT(*) AS count FROM organizations');
  if (existing.count > 0) return;

  const timestamp = now();
  const hash = (password) => bcrypt.hashSync(password, 12);

  transaction(() => {
    db.run(
      `INSERT INTO organizations (id, name, industry, size, website, location, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        DEMO_ORG_ID,
        'Northwind Labs',
        'Software & SaaS',
        '51–200 employees',
        'northwindlabs.example',
        'Bengaluru, India',
        timestamp
      ]
    );

    const adminId = 'user-demo-admin';
    const managerId = 'user-demo-manager';

    const insertUser = (user) =>
      db.run(
        `INSERT INTO users (id, org_id, username, password_hash, role, name, email,
                            employee_id, department, manager_id, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          user.id,
          DEMO_ORG_ID,
          user.username,
          hash(user.password),
          user.role,
          user.name,
          user.email,
          user.employeeId || '',
          user.department || '',
          user.managerId || null,
          user.createdBy || null,
          timestamp
        ]
      );

    insertUser({
      id: adminId,
      username: 'admin',
      password: 'admin123',
      role: ROLES.ADMIN,
      name: 'Aarav Mehta',
      email: 'admin@northwindlabs.example'
    });

    insertUser({
      id: managerId,
      username: 'manager',
      password: 'manager123',
      role: ROLES.MANAGER,
      name: 'Priya Nair',
      email: 'manager@northwindlabs.example',
      department: 'Engineering',
      createdBy: adminId
    });

    insertUser({
      id: 'user-demo-employee',
      username: 'employee',
      password: 'employee123',
      role: ROLES.EMPLOYEE,
      name: 'Rohan Verma',
      email: 'employee@northwindlabs.example',
      employeeId: 'EMP-1001',
      department: 'Engineering',
      managerId,
      createdBy: managerId
    });
  });

  console.log('🌱 Seeded demo organisation "Northwind Labs" (admin / manager / employee)');
};

module.exports = {
  db,
  newId,
  now,
  transaction,
  publicUser,
  publicOrganization,
  publicSubmission,
  seedDemoData,
  DB_PATH,
  DATA_DIR
};
