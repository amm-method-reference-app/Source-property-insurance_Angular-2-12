'use strict';
// Database bootstrap: opens a local SQLite file and applies the schema.
// Synthetic demo data only. Money is stored as integer cents.
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('admin','underwriter','agent','adjuster','viewer')),
  password_salt TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  failed_attempts INTEGER NOT NULL DEFAULT 0,
  locked_until TEXT,
  active INTEGER NOT NULL DEFAULT 1
);
CREATE TABLE IF NOT EXISTS sessions (
  token TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  expires_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS customers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone TEXT
);
CREATE INDEX IF NOT EXISTS ix_customers_name ON customers(full_name);
CREATE TABLE IF NOT EXISTS properties (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  address TEXT NOT NULL,
  property_type TEXT NOT NULL CHECK (property_type IN ('house','condo','commercial')),
  year_built INTEGER NOT NULL CHECK (year_built BETWEEN 1800 AND 2100)
);
CREATE INDEX IF NOT EXISTS ix_properties_customer ON properties(customer_id);
CREATE TABLE IF NOT EXISTS policies (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  policy_no TEXT UNIQUE,
  customer_id INTEGER NOT NULL REFERENCES customers(id),
  property_id INTEGER NOT NULL REFERENCES properties(id),
  status TEXT NOT NULL CHECK (status IN ('quoted','referred','bound','cancelled')),
  coverage_limit_cents INTEGER NOT NULL CHECK (coverage_limit_cents > 0),
  premium_cents INTEGER NOT NULL CHECK (premium_cents > 0),
  effective_date TEXT NOT NULL,
  expiry_date TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS ix_policies_status ON policies(status);
CREATE TABLE IF NOT EXISTS claims (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  claim_no TEXT UNIQUE,
  policy_id INTEGER NOT NULL REFERENCES policies(id),
  loss_date TEXT NOT NULL,
  description TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open','closed')),
  reserve_cents INTEGER NOT NULL CHECK (reserve_cents >= 0),
  paid_cents INTEGER NOT NULL DEFAULT 0 CHECK (paid_cents >= 0),
  CHECK (paid_cents <= reserve_cents)
);
CREATE INDEX IF NOT EXISTS ix_claims_policy ON claims(policy_id);
CREATE TABLE IF NOT EXISTS payments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  claim_id INTEGER NOT NULL REFERENCES claims(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  paid_at TEXT NOT NULL,
  paid_by TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS invoices (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  policy_id INTEGER NOT NULL REFERENCES policies(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  paid_cents INTEGER NOT NULL DEFAULT 0 CHECK (paid_cents >= 0),
  due_date TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('open','paid','void')),
  CHECK (paid_cents <= amount_cents)
);
CREATE INDEX IF NOT EXISTS ix_invoices_policy ON invoices(policy_id);
CREATE TABLE IF NOT EXISTS receipts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  invoice_id INTEGER NOT NULL REFERENCES invoices(id),
  amount_cents INTEGER NOT NULL CHECK (amount_cents > 0),
  received_at TEXT NOT NULL,
  received_by TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS tasks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  entity TEXT,
  entity_id TEXT,
  assignee TEXT NOT NULL,
  due_date TEXT,
  status TEXT NOT NULL CHECK (status IN ('open','done'))
);
CREATE TABLE IF NOT EXISTS documents (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity TEXT NOT NULL CHECK (entity IN ('customer','policy','claim')),
  entity_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL CHECK (length(content) <= 20000),
  created_by TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS job_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  job TEXT NOT NULL,
  started_at TEXT NOT NULL,
  affected INTEGER NOT NULL,
  outcome TEXT NOT NULL,
  detail TEXT
);
CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT NOT NULL,
  entity_id TEXT,
  outcome TEXT NOT NULL,
  at TEXT NOT NULL
);
`;

function openDb(file) {
  if (file !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(file)), { recursive: true });
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  if (file !== ':memory:') db.pragma('journal_mode = WAL');
  db.exec(SCHEMA);
  return db;
}

module.exports = { openDb, SCHEMA };
