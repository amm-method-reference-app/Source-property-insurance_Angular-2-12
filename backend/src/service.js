'use strict';
// Business rules and persistence. All money is integer cents. Every protected
// operation checks the caller's role here (trusted boundary), not in the UI.
const crypto = require('crypto');

const MAX_FAILED = 5;
const LOCK_MINUTES = 15;
const SESSION_MINUTES = 30;
const REFERRAL_LIMIT_CENTS = 100000000; // 1,000,000.00 coverage triggers referral
const ROLE_PERMS = {
  admin: ['customer.write', 'policy.write', 'claim.write', 'payment.write', 'audit.read', 'billing.write', 'task.write', 'job.run', 'user.admin'],
  underwriter: ['customer.write', 'policy.write', 'policy.refer', 'task.write'],
  agent: ['customer.write', 'policy.write', 'billing.write', 'task.write'],
  adjuster: ['claim.write', 'payment.write', 'task.write'],
  viewer: [],
};

class DomainError extends Error {
  constructor(message, status = 400) { super(message); this.status = status; }
}

function hashPassword(password, salt) {
  return crypto.pbkdf2Sync(password, salt, 120000, 32, 'sha256').toString('hex');
}
function newSalt() { return crypto.randomBytes(16).toString('hex'); }
function nowIso(now = new Date()) { return now.toISOString(); }
function addMinutes(date, m) { return new Date(date.getTime() + m * 60000); }
function toCents(value) {
  if (typeof value === 'number') {
    if (!Number.isFinite(value)) throw new DomainError('amount must be a finite number');
    return Math.round(value * 100);
  }
  if (typeof value !== 'string' || !/^\d+(\.\d{1,2})?$/.test(value.trim())) {
    throw new DomainError('amount must be a positive decimal with at most 2 places');
  }
  const [whole, frac = ''] = value.trim().split('.');
  return Number(whole) * 100 + Number((frac + '00').slice(0, 2));
}
function formatCents(c) { return (c / 100).toFixed(2); }
function requireText(v, field, max = 200) {
  if (typeof v !== 'string' || !v.trim()) throw new DomainError(`${field} is required`);
  if (v.trim().length > max) throw new DomainError(`${field} is too long`);
  return v.trim();
}

class Service {
  constructor(db, { clock = () => new Date() } = {}) {
    this.db = db;
    this.clock = clock;
  }

  // ---------- users, authentication, sessions ----------
  createUser({ username, fullName, role, password }) {
    if (!ROLE_PERMS[role]) throw new DomainError('unknown role');
    if (typeof password !== 'string' || password.length < 8) throw new DomainError('password must be at least 8 characters');
    const salt = newSalt();
    this.db.prepare(`INSERT INTO users (username, full_name, role, password_salt, password_hash)
      VALUES (?,?,?,?,?)`).run(requireText(username, 'username', 50), requireText(fullName, 'fullName'), role, salt, hashPassword(password, salt));
  }

  login(username, password) {
    const now = this.clock();
    const u = this.db.prepare('SELECT * FROM users WHERE username = ?').get(username);
    if (!u || !u.active) throw new DomainError('invalid username or password', 401);
    if (u.locked_until && new Date(u.locked_until) > now) throw new DomainError('account is locked, try again later', 423);
    const candidate = Buffer.from(hashPassword(password, u.password_salt), 'hex');
    const stored = Buffer.from(u.password_hash, 'hex');
    const ok = candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
    if (!ok) {
      const attempts = u.failed_attempts + 1;
      const lockedUntil = attempts >= MAX_FAILED ? nowIso(addMinutes(now, LOCK_MINUTES)) : null;
      this.db.prepare('UPDATE users SET failed_attempts = ?, locked_until = ? WHERE id = ?')
        .run(lockedUntil ? 0 : attempts, lockedUntil, u.id);
      this.audit(username, 'login', 'user', String(u.id), 'failed');
      throw new DomainError('invalid username or password', 401);
    }
    this.db.prepare('UPDATE users SET failed_attempts = 0, locked_until = NULL WHERE id = ?').run(u.id);
    const token = crypto.randomBytes(24).toString('hex');
    this.db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?,?,?)')
      .run(token, u.id, nowIso(addMinutes(now, SESSION_MINUTES)));
    this.audit(username, 'login', 'user', String(u.id), 'ok');
    return { token, user: { id: u.id, username: u.username, fullName: u.full_name, role: u.role } };
  }

  logout(token) { this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token); }

  // Returns the caller or throws 401; enforces expiry and the required permission.
  authorize(token, permission) {
    const row = this.db.prepare(`SELECT s.expires_at, u.id, u.username, u.full_name, u.role, u.active
      FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token = ?`).get(token || '');
    if (!row || !row.active || new Date(row.expires_at) <= this.clock()) {
      if (row) this.db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
      throw new DomainError('session missing or expired', 401);
    }
    const user = { id: row.id, username: row.username, fullName: row.full_name, role: row.role };
    if (permission && !ROLE_PERMS[row.role].includes(permission)) {
      this.audit(row.username, permission, 'access', null, 'denied');
      throw new DomainError('not permitted for your role', 403);
    }
    return user;
  }

  audit(username, action, entity, entityId, outcome) {
    this.db.prepare('INSERT INTO audit_log (username, action, entity, entity_id, outcome, at) VALUES (?,?,?,?,?,?)')
      .run(username, action, entity, entityId, outcome, nowIso(this.clock()));
  }

  // ---------- customers and properties ----------
  createCustomer(token, { fullName, email, phone, address, propertyType, yearBuilt }) {
    const u = this.authorize(token, 'customer.write');
    const name = requireText(fullName, 'fullName');
    const mail = requireText(email, 'email', 120).toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) throw new DomainError('email is not valid');
    if (!['house', 'condo', 'commercial'].includes(propertyType)) throw new DomainError('propertyType is invalid');
    const year = Number(yearBuilt);
    if (!Number.isInteger(year) || year < 1800 || year > this.clock().getFullYear()) throw new DomainError('yearBuilt is out of range');
    const addr = requireText(address, 'address');
    const dup = this.db.prepare('SELECT id FROM customers WHERE email = ?').get(mail);
    if (dup) throw new DomainError('a customer with this email already exists', 409);
    const tx = this.db.transaction(() => {
      const c = this.db.prepare('INSERT INTO customers (full_name, email, phone) VALUES (?,?,?)').run(name, mail, phone || null);
      const p = this.db.prepare('INSERT INTO properties (customer_id, address, property_type, year_built) VALUES (?,?,?,?)')
        .run(c.lastInsertRowid, addr, propertyType, year);
      this.audit(u.username, 'create', 'customer', String(c.lastInsertRowid), 'ok');
      return { customerId: Number(c.lastInsertRowid), propertyId: Number(p.lastInsertRowid) };
    });
    return tx();
  }

  listCustomers(token, query = '', limit = 50) {
    this.authorize(token);
    const safeLimit = Math.min(Math.max(Number(limit) || 50, 1), 200);
    return this.db.prepare(`SELECT id, full_name AS fullName, email FROM customers
      WHERE full_name LIKE ? OR email LIKE ? ORDER BY full_name LIMIT ?`)
      .all(`%${query}%`, `%${query}%`, safeLimit);
  }

  // ---------- policies ----------
  // Premium rule: base rate 0.35% of coverage, +25% for buildings older than 50 years.
  quote(token, { propertyId, coverageLimit }) {
    this.authorize(token, 'policy.write');
    const prop = this.db.prepare('SELECT * FROM properties WHERE id = ?').get(propertyId);
    if (!prop) throw new DomainError('property not found', 404);
    const limitCents = toCents(coverageLimit);
    if (limitCents <= 0) throw new DomainError('coverage limit must be positive');
    const age = this.clock().getFullYear() - prop.year_built;
    const premiumCents = Math.round(limitCents * 0.0035 * (age > 50 ? 1.25 : 1));
    const referred = limitCents > REFERRAL_LIMIT_CENTS;
    return { propertyId, coverageLimitCents: limitCents, premiumCents, referred };
  }

  bindPolicy(token, { propertyId, coverageLimit, effectiveDate }) {
    const u = this.authorize(token, 'policy.write');
    const q = this.quote(token, { propertyId, coverageLimit });
    if (!/^\d{4}-\d{2}-\d{2}$/.test(effectiveDate || '')) throw new DomainError('effectiveDate must be YYYY-MM-DD');
    const prop = this.db.prepare('SELECT customer_id FROM properties WHERE id = ?').get(propertyId);
    const eff = new Date(effectiveDate + 'T00:00:00Z');
    const exp = new Date(eff.getTime());
    exp.setUTCFullYear(exp.getUTCFullYear() + 1);
    const status = q.referred ? 'referred' : 'bound';
    const tx = this.db.transaction(() => {
      const r = this.db.prepare(`INSERT INTO policies (customer_id, property_id, status, coverage_limit_cents, premium_cents, effective_date, expiry_date)
        VALUES (?,?,?,?,?,?,?)`).run(prop.customer_id, propertyId, status, q.coverageLimitCents, q.premiumCents,
        effectiveDate, exp.toISOString().slice(0, 10));
      const policyNo = 'POL-' + String(r.lastInsertRowid).padStart(6, '0');
      this.db.prepare('UPDATE policies SET policy_no = ? WHERE id = ?').run(policyNo, r.lastInsertRowid);
      this.audit(u.username, status === 'bound' ? 'bind' : 'refer', 'policy', policyNo, 'ok');
      return { policyId: Number(r.lastInsertRowid), policyNo, status };
    });
    return tx();
  }

  decideReferral(token, policyId, decision) {
    const u = this.authorize(token, 'policy.refer');
    const p = this.db.prepare('SELECT * FROM policies WHERE id = ?').get(policyId);
    if (!p) throw new DomainError('policy not found', 404);
    if (p.status !== 'referred') throw new DomainError(`cannot decide a policy in status ${p.status}`, 409);
    if (decision !== 'approve' && decision !== 'decline') throw new DomainError('decision must be approve or decline');
    const next = decision === 'approve' ? 'bound' : 'cancelled';
    this.db.prepare('UPDATE policies SET status = ? WHERE id = ?').run(next, policyId);
    this.audit(u.username, 'referral.' + decision, 'policy', p.policy_no, 'ok');
    return { policyId, status: next };
  }

  cancelPolicy(token, policyId) {
    const u = this.authorize(token, 'policy.write');
    const p = this.db.prepare('SELECT * FROM policies WHERE id = ?').get(policyId);
    if (!p) throw new DomainError('policy not found', 404);
    if (p.status !== 'bound') throw new DomainError(`cannot cancel a policy in status ${p.status}`, 409);
    this.db.prepare("UPDATE policies SET status = 'cancelled' WHERE id = ?").run(policyId);
    this.audit(u.username, 'cancel', 'policy', p.policy_no, 'ok');
    return { policyId, status: 'cancelled' };
  }

  listPolicies(token, status) {
    this.authorize(token);
    if (status && !['quoted', 'referred', 'bound', 'cancelled'].includes(status)) throw new DomainError('invalid status filter');
    const rows = status
      ? this.db.prepare('SELECT id, policy_no AS policyNo, status, premium_cents AS premiumCents, coverage_limit_cents AS coverageLimitCents FROM policies WHERE status = ? ORDER BY id LIMIT 200').all(status)
      : this.db.prepare('SELECT id, policy_no AS policyNo, status, premium_cents AS premiumCents, coverage_limit_cents AS coverageLimitCents FROM policies ORDER BY id LIMIT 200').all();
    return rows;
  }

  // ---------- claims and payments ----------
  fileClaim(token, { policyId, lossDate, description, reserve }) {
    const u = this.authorize(token, 'claim.write');
    const p = this.db.prepare('SELECT * FROM policies WHERE id = ?').get(policyId);
    if (!p) throw new DomainError('policy not found', 404);
    if (p.status !== 'bound') throw new DomainError('claims can only be filed against bound policies', 409);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(lossDate || '')) throw new DomainError('lossDate must be YYYY-MM-DD');
    if (lossDate < p.effective_date || lossDate > p.expiry_date) throw new DomainError('loss date is outside the policy period');
    const reserveCents = toCents(reserve);
    if (reserveCents <= 0 || reserveCents > p.coverage_limit_cents) throw new DomainError('reserve must be positive and within the coverage limit');
    const desc = requireText(description, 'description', 500);
    const tx = this.db.transaction(() => {
      const r = this.db.prepare('INSERT INTO claims (policy_id, loss_date, description, status, reserve_cents) VALUES (?,?,?,?,?)')
        .run(policyId, lossDate, desc, 'open', reserveCents);
      const claimNo = 'CLM-' + String(r.lastInsertRowid).padStart(6, '0');
      this.db.prepare('UPDATE claims SET claim_no = ? WHERE id = ?').run(claimNo, r.lastInsertRowid);
      this.audit(u.username, 'fnol', 'claim', claimNo, 'ok');
      return { claimId: Number(r.lastInsertRowid), claimNo };
    });
    return tx();
  }

  payClaim(token, claimId, amount) {
    const u = this.authorize(token, 'payment.write');
    const amountCents = toCents(amount);
    if (amountCents <= 0) throw new DomainError('payment must be positive');
    const tx = this.db.transaction(() => {
      const c = this.db.prepare('SELECT * FROM claims WHERE id = ?').get(claimId);
      if (!c) throw new DomainError('claim not found', 404);
      if (c.status !== 'open') throw new DomainError('claim is closed', 409);
      if (c.paid_cents + amountCents > c.reserve_cents) throw new DomainError('payment exceeds the reserve', 409);
      this.db.prepare('UPDATE claims SET paid_cents = paid_cents + ? WHERE id = ?').run(amountCents, claimId);
      this.db.prepare('INSERT INTO payments (claim_id, amount_cents, paid_at, paid_by) VALUES (?,?,?,?)')
        .run(claimId, amountCents, nowIso(this.clock()), u.username);
      this.audit(u.username, 'payment', 'claim', c.claim_no, 'ok');
      return { claimId, paidCents: c.paid_cents + amountCents, reserveCents: c.reserve_cents };
    });
    return tx();
  }

  listClaims(token) {
    this.authorize(token);
    return this.db.prepare(`SELECT id, claim_no AS claimNo, status, reserve_cents AS reserveCents, paid_cents AS paidCents
      FROM claims ORDER BY id LIMIT 200`).all();
  }

  // ---------- audit and reporting ----------
  auditSearch(token, username) {
    this.authorize(token, 'audit.read');
    return this.db.prepare('SELECT * FROM audit_log WHERE (? IS NULL OR username = ?) ORDER BY id DESC LIMIT 200')
      .all(username || null, username || null);
  }

  // CSV with RFC 4180 escaping: quote fields containing commas, quotes or newlines.
  policiesCsv(token) {
    const rows = this.listPolicies(token);
    const esc = (v) => {
      const s = String(v);
      return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
    };
    const lines = ['policy_no,status,coverage,premium'];
    for (const r of rows) {
      lines.push([r.policyNo, r.status, formatCents(r.coverageLimitCents), formatCents(r.premiumCents)].map(esc).join(','));
    }
    return lines.join('\n') + '\n';
  }
}

require('./service-ext')(Service, DomainError, { toCents, requireText, hashPassword, newSalt });

module.exports = { Service, DomainError, toCents, formatCents, hashPassword, newSalt, ROLE_PERMS, MAX_FAILED, LOCK_MINUTES, SESSION_MINUTES };
