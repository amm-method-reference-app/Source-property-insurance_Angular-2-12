'use strict';
// Second half of the domain service: endorsement, renewal, reinstatement, billing,
// tasks, documents, batch jobs, user administration and the dashboard.
// Everything runs through Service.authorize() so roles are enforced at the trusted boundary.
module.exports = function extend(Service, DomainError, h) {
  const P = Service.prototype;
  const today = (svc) => svc.clock().toISOString().slice(0, 10);
  const rate = (svc, limitCents, yearBuilt) =>
    Math.round(limitCents * 0.0035 * (svc.clock().getFullYear() - yearBuilt > 50 ? 1.25 : 1));
  const policyOr404 = (svc, id) => {
    const p = svc.db.prepare('SELECT p.*, pr.year_built FROM policies p JOIN properties pr ON pr.id = p.property_id WHERE p.id = ?').get(id);
    if (!p) throw new DomainError('policy not found', 404);
    return p;
  };

  // ---- policy changes ----
  P.endorsePolicy = function (token, policyId, coverageLimit) {
    const u = this.authorize(token, 'policy.write');
    const p = policyOr404(this, policyId);
    if (p.status !== 'bound') throw new DomainError(`cannot endorse a policy in status ${p.status}`, 409);
    const limit = h.toCents(coverageLimit);
    if (limit <= 0) throw new DomainError('coverage limit must be positive');
    if (limit > 100000000) throw new DomainError('limits above 1,000,000.00 need a new referred policy', 409);
    const open = this.db.prepare("SELECT COALESCE(SUM(reserve_cents),0) r FROM claims WHERE policy_id = ? AND status = 'open'").get(policyId).r;
    if (limit < open) throw new DomainError('new limit is below open claim reserves', 409);
    const premium = rate(this, limit, p.year_built);
    this.db.prepare('UPDATE policies SET coverage_limit_cents = ?, premium_cents = ? WHERE id = ?').run(limit, premium, policyId);
    this.audit(u.username, 'endorse', 'policy', p.policy_no, 'ok');
    return { policyId, coverageLimitCents: limit, premiumCents: premium };
  };

  P.renewPolicy = function (token, policyId) {
    const u = this.authorize(token, 'policy.write');
    const p = policyOr404(this, policyId);
    if (p.status !== 'bound') throw new DomainError(`cannot renew a policy in status ${p.status}`, 409);
    if (p.expiry_date > new Date(this.clock().getTime() + 60 * 86400000).toISOString().slice(0, 10)) {
      throw new DomainError('renewal opens 60 days before expiry', 409);
    }
    const dup = this.db.prepare("SELECT id FROM policies WHERE property_id = ? AND effective_date = ? AND status IN ('bound','referred')").get(p.property_id, p.expiry_date);
    if (dup) throw new DomainError('policy is already renewed', 409);
    const exp = new Date(p.expiry_date + 'T00:00:00Z');
    exp.setUTCFullYear(exp.getUTCFullYear() + 1);
    const premium = rate(this, p.coverage_limit_cents, p.year_built);
    const tx = this.db.transaction(() => {
      const r = this.db.prepare(`INSERT INTO policies (customer_id, property_id, status, coverage_limit_cents, premium_cents, effective_date, expiry_date)
        VALUES (?,?,?,?,?,?,?)`).run(p.customer_id, p.property_id, 'bound', p.coverage_limit_cents, premium, p.expiry_date, exp.toISOString().slice(0, 10));
      const no = 'POL-' + String(r.lastInsertRowid).padStart(6, '0');
      this.db.prepare('UPDATE policies SET policy_no = ? WHERE id = ?').run(no, r.lastInsertRowid);
      this.audit(u.username, 'renew', 'policy', p.policy_no + '->' + no, 'ok');
      return { policyId: Number(r.lastInsertRowid), policyNo: no };
    });
    return tx();
  };

  P.reinstatePolicy = function (token, policyId) {
    const u = this.authorize(token, 'policy.refer');
    const p = policyOr404(this, policyId);
    if (p.status !== 'cancelled') throw new DomainError(`cannot reinstate a policy in status ${p.status}`, 409);
    const was = this.db.prepare("SELECT 1 x FROM audit_log WHERE entity = 'policy' AND entity_id = ? AND action = 'cancel' AND outcome = 'ok'").get(p.policy_no);
    if (!was) throw new DomainError('only policies cancelled by request can be reinstated', 409);
    if (p.expiry_date < today(this)) throw new DomainError('policy period has ended', 409);
    this.db.prepare("UPDATE policies SET status = 'bound' WHERE id = ?").run(policyId);
    this.audit(u.username, 'reinstate', 'policy', p.policy_no, 'ok');
    return { policyId, status: 'bound' };
  };

  // ---- billing ----
  P.createInvoice = function (token, policyId) {
    const u = this.authorize(token, 'billing.write');
    const p = policyOr404(this, policyId);
    if (p.status !== 'bound') throw new DomainError('invoices need a bound policy', 409);
    const dup = this.db.prepare("SELECT id FROM invoices WHERE policy_id = ? AND status != 'void'").get(policyId);
    if (dup) throw new DomainError('policy already has an invoice', 409);
    const r = this.db.prepare("INSERT INTO invoices (policy_id, amount_cents, due_date, status) VALUES (?,?,?,'open')")
      .run(policyId, p.premium_cents, p.effective_date);
    this.audit(u.username, 'invoice', 'policy', p.policy_no, 'ok');
    return { invoiceId: Number(r.lastInsertRowid), amountCents: p.premium_cents };
  };

  P.payInvoice = function (token, invoiceId, amount) {
    const u = this.authorize(token, 'billing.write');
    const cents = h.toCents(amount);
    if (cents <= 0) throw new DomainError('payment must be positive');
    const tx = this.db.transaction(() => {
      const inv = this.db.prepare('SELECT * FROM invoices WHERE id = ?').get(invoiceId);
      if (!inv) throw new DomainError('invoice not found', 404);
      if (inv.status !== 'open') throw new DomainError(`invoice is ${inv.status}`, 409);
      if (inv.paid_cents + cents > inv.amount_cents) throw new DomainError('payment exceeds the balance', 409);
      const paid = inv.paid_cents + cents;
      this.db.prepare('UPDATE invoices SET paid_cents = ?, status = ? WHERE id = ?').run(paid, paid === inv.amount_cents ? 'paid' : 'open', invoiceId);
      this.db.prepare('INSERT INTO receipts (invoice_id, amount_cents, received_at, received_by) VALUES (?,?,?,?)')
        .run(invoiceId, cents, this.clock().toISOString(), u.username);
      this.audit(u.username, 'receipt', 'invoice', String(invoiceId), 'ok');
      return { invoiceId, paidCents: paid, balanceCents: inv.amount_cents - paid };
    });
    return tx();
  };

  P.listInvoices = function (token, status) {
    this.authorize(token);
    if (status && !['open', 'paid', 'void'].includes(status)) throw new DomainError('invalid status filter');
    const sql = `SELECT i.id, p.policy_no AS policyNo, i.amount_cents AS amountCents, i.paid_cents AS paidCents, i.due_date AS dueDate, i.status
      FROM invoices i JOIN policies p ON p.id = i.policy_id`;
    return (status ? this.db.prepare(sql + ' WHERE i.status = ? ORDER BY i.id LIMIT 200').all(status) : this.db.prepare(sql + ' ORDER BY i.id LIMIT 200').all());
  };

  // ---- tasks and documents ----
  P.createTask = function (token, { title, assignee, dueDate, entity, entityId }) {
    const u = this.authorize(token, 'task.write');
    const who = this.db.prepare('SELECT username FROM users WHERE username = ? AND active = 1').get(assignee || u.username);
    if (!who) throw new DomainError('assignee not found', 404);
    if (dueDate && !/^\d{4}-\d{2}-\d{2}$/.test(dueDate)) throw new DomainError('dueDate must be YYYY-MM-DD');
    const r = this.db.prepare("INSERT INTO tasks (title, entity, entity_id, assignee, due_date, status) VALUES (?,?,?,?,?,'open')")
      .run(h.requireText(title, 'title'), entity || null, entityId ? String(entityId) : null, who.username, dueDate || null);
    this.audit(u.username, 'task.create', 'task', String(r.lastInsertRowid), 'ok');
    return { taskId: Number(r.lastInsertRowid) };
  };

  P.listTasks = function (token, mineOnly) {
    const u = this.authorize(token);
    const sql = 'SELECT id, title, entity, entity_id AS entityId, assignee, due_date AS dueDate, status FROM tasks';
    return mineOnly ? this.db.prepare(sql + ' WHERE assignee = ? ORDER BY status DESC, id LIMIT 200').all(u.username)
      : this.db.prepare(sql + ' ORDER BY id DESC LIMIT 200').all();
  };

  P.completeTask = function (token, taskId) {
    const u = this.authorize(token, 'task.write');
    const t = this.db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    if (!t) throw new DomainError('task not found', 404);
    if (t.assignee !== u.username && u.role !== 'admin') throw new DomainError('only the assignee or an admin can complete a task', 403);
    if (t.status === 'done') throw new DomainError('task already done', 409);
    this.db.prepare("UPDATE tasks SET status = 'done' WHERE id = ?").run(taskId);
    this.audit(u.username, 'task.done', 'task', String(taskId), 'ok');
    return { taskId, status: 'done' };
  };

  P.addDocument = function (token, { entity, entityId, title, content }) {
    const u = this.authorize(token, 'task.write');
    const table = { customer: 'customers', policy: 'policies', claim: 'claims' }[entity];
    if (!table) throw new DomainError('entity must be customer, policy or claim');
    if (!this.db.prepare(`SELECT 1 x FROM ${table} WHERE id = ?`).get(Number(entityId))) throw new DomainError('entity not found', 404);
    if (typeof content !== 'string' || !content.length || content.length > 20000) throw new DomainError('content must be 1 to 20000 characters');
    const r = this.db.prepare('INSERT INTO documents (entity, entity_id, title, content, created_by, created_at) VALUES (?,?,?,?,?,?)')
      .run(entity, Number(entityId), h.requireText(title, 'title'), content, u.username, this.clock().toISOString());
    this.audit(u.username, 'document.add', entity, String(entityId), 'ok');
    return { documentId: Number(r.lastInsertRowid) };
  };

  P.listDocuments = function (token, entity, entityId) {
    this.authorize(token);
    return this.db.prepare('SELECT id, entity, entity_id AS entityId, title, created_by AS createdBy, created_at AS createdAt FROM documents WHERE entity = ? AND entity_id = ? ORDER BY id DESC LIMIT 100')
      .all(String(entity), Number(entityId));
  };

  P.getDocument = function (token, id) {
    this.authorize(token);
    const d = this.db.prepare('SELECT id, entity, entity_id AS entityId, title, content FROM documents WHERE id = ?').get(id);
    if (!d) throw new DomainError('document not found', 404);
    return d;
  };

  // ---- batch jobs (idempotent, each run is logged) ----
  const JOBS = {
    expire(svc) {
      const r = svc.db.prepare("UPDATE policies SET status = 'cancelled' WHERE status = 'bound' AND expiry_date < ?").run(today(svc));
      return r.changes;
    },
    invoice(svc) {
      const rows = svc.db.prepare(`SELECT p.id, p.premium_cents, p.effective_date FROM policies p
        WHERE p.status = 'bound' AND NOT EXISTS (SELECT 1 FROM invoices i WHERE i.policy_id = p.id AND i.status != 'void')`).all();
      const ins = svc.db.prepare("INSERT INTO invoices (policy_id, amount_cents, due_date, status) VALUES (?,?,?,'open')");
      for (const r of rows) ins.run(r.id, r.premium_cents, r.effective_date);
      return rows.length;
    },
    closeclaims(svc) {
      return svc.db.prepare("UPDATE claims SET status = 'closed' WHERE status = 'open' AND paid_cents = reserve_cents").run().changes;
    },
    renewalreminders(svc) {
      const limit = new Date(svc.clock().getTime() + 60 * 86400000).toISOString().slice(0, 10);
      const rows = svc.db.prepare(`SELECT p.id, p.policy_no FROM policies p WHERE p.status = 'bound' AND p.expiry_date <= ? AND p.expiry_date >= ?
        AND NOT EXISTS (SELECT 1 FROM tasks t WHERE t.entity = 'policy' AND t.entity_id = CAST(p.id AS TEXT) AND t.title LIKE 'Renewal due%')`).all(limit, today(svc));
      const ins = svc.db.prepare("INSERT INTO tasks (title, entity, entity_id, assignee, due_date, status) VALUES (?,?,?,?,?,'open')");
      for (const r of rows) ins.run('Renewal due ' + r.policy_no, 'policy', String(r.id), 'admin', limit);
      return rows.length;
    },
  };
  P.jobNames = () => Object.keys(JOBS);

  P.runJob = function (token, name) {
    const u = this.authorize(token, 'job.run');
    if (!JOBS[name]) throw new DomainError('unknown job', 404);
    const started = this.clock().toISOString();
    let affected = 0, outcome = 'ok', detail = null;
    try {
      affected = this.db.transaction(() => JOBS[name](this))();
    } catch (e) {
      outcome = 'failed';
      detail = String(e.message).slice(0, 200);
    }
    this.db.prepare('INSERT INTO job_runs (job, started_at, affected, outcome, detail) VALUES (?,?,?,?,?)').run(name, started, affected, outcome, detail);
    this.audit(u.username, 'job.' + name, 'job', null, outcome);
    if (outcome === 'failed') throw new DomainError('job failed: ' + detail, 500);
    return { job: name, affected, outcome };
  };

  P.listJobRuns = function (token) {
    this.authorize(token, 'job.run');
    return this.db.prepare('SELECT id, job, started_at AS startedAt, affected, outcome, detail FROM job_runs ORDER BY id DESC LIMIT 100').all();
  };

  // ---- user administration ----
  P.listUsers = function (token) {
    this.authorize(token, 'user.admin');
    return this.db.prepare('SELECT id, username, full_name AS fullName, role, active, locked_until AS lockedUntil FROM users ORDER BY username').all();
  };

  P.setUserActive = function (token, userId, active) {
    const u = this.authorize(token, 'user.admin');
    const t = this.db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
    if (!t) throw new DomainError('user not found', 404);
    if (t.id === u.id) throw new DomainError('you cannot change your own status', 409);
    this.db.prepare('UPDATE users SET active = ? WHERE id = ?').run(active ? 1 : 0, userId);
    if (!active) this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    this.audit(u.username, active ? 'user.enable' : 'user.disable', 'user', String(userId), 'ok');
    return { userId, active: !!active };
  };

  P.resetPassword = function (token, userId, newPassword) {
    const u = this.authorize(token, 'user.admin');
    if (typeof newPassword !== 'string' || newPassword.length < 8) throw new DomainError('password must be at least 8 characters');
    const t = this.db.prepare('SELECT id FROM users WHERE id = ?').get(userId);
    if (!t) throw new DomainError('user not found', 404);
    const salt = h.newSalt();
    this.db.prepare('UPDATE users SET password_salt = ?, password_hash = ?, failed_attempts = 0, locked_until = NULL WHERE id = ?')
      .run(salt, h.hashPassword(newPassword, salt), userId);
    this.db.prepare('DELETE FROM sessions WHERE user_id = ?').run(userId);
    this.audit(u.username, 'user.reset', 'user', String(userId), 'ok');
    return { userId };
  };

  P.changePassword = function (token, oldPassword, newPassword) {
    const u = this.authorize(token);
    if (typeof newPassword !== 'string' || newPassword.length < 8) throw new DomainError('password must be at least 8 characters');
    const row = this.db.prepare('SELECT * FROM users WHERE id = ?').get(u.id);
    if (h.hashPassword(String(oldPassword), row.password_salt) !== row.password_hash) {
      this.audit(u.username, 'password.change', 'user', String(u.id), 'failed');
      throw new DomainError('current password is incorrect', 403);
    }
    const salt = h.newSalt();
    this.db.prepare('UPDATE users SET password_salt = ?, password_hash = ? WHERE id = ?').run(salt, h.hashPassword(newPassword, salt), u.id);
    this.audit(u.username, 'password.change', 'user', String(u.id), 'ok');
    return { ok: true };
  };

  // ---- read-only detail views ----
  P.getCustomer = function (token, id) {
    this.authorize(token);
    const c = this.db.prepare('SELECT id, full_name AS fullName, email, phone FROM customers WHERE id = ?').get(id);
    if (!c) throw new DomainError('customer not found', 404);
    c.properties = this.db.prepare('SELECT id, address, property_type AS propertyType, year_built AS yearBuilt FROM properties WHERE customer_id = ? ORDER BY id').all(id);
    c.policies = this.db.prepare(`SELECT id, policy_no AS policyNo, status, property_id AS propertyId, premium_cents AS premiumCents,
      coverage_limit_cents AS coverageLimitCents, effective_date AS effectiveDate, expiry_date AS expiryDate FROM policies WHERE customer_id = ? ORDER BY id`).all(id);
    return c;
  };

  P.getPolicy = function (token, id) {
    this.authorize(token);
    const p = this.db.prepare(`SELECT p.id, p.policy_no AS policyNo, p.status, p.customer_id AS customerId, c.full_name AS customerName,
      p.property_id AS propertyId, pr.address, pr.year_built AS yearBuilt, p.premium_cents AS premiumCents, p.coverage_limit_cents AS coverageLimitCents,
      p.effective_date AS effectiveDate, p.expiry_date AS expiryDate
      FROM policies p JOIN customers c ON c.id = p.customer_id JOIN properties pr ON pr.id = p.property_id WHERE p.id = ?`).get(id);
    if (!p) throw new DomainError('policy not found', 404);
    p.claims = this.db.prepare('SELECT id, claim_no AS claimNo, status, reserve_cents AS reserveCents, paid_cents AS paidCents FROM claims WHERE policy_id = ? ORDER BY id').all(id);
    p.invoices = this.db.prepare('SELECT id, amount_cents AS amountCents, paid_cents AS paidCents, due_date AS dueDate, status FROM invoices WHERE policy_id = ? ORDER BY id').all(id);
    return p;
  };

  P.dashboard = function (token) {
    this.authorize(token);
    const n = (sql, ...a) => this.db.prepare(sql).get(...a).n;
    return {
      customers: n('SELECT COUNT(*) n FROM customers'),
      boundPolicies: n("SELECT COUNT(*) n FROM policies WHERE status = 'bound'"),
      referredPolicies: n("SELECT COUNT(*) n FROM policies WHERE status = 'referred'"),
      openClaims: n("SELECT COUNT(*) n FROM claims WHERE status = 'open'"),
      outstandingCents: n("SELECT COALESCE(SUM(amount_cents - paid_cents),0) n FROM invoices WHERE status = 'open'"),
      openTasks: n("SELECT COUNT(*) n FROM tasks WHERE status = 'open'"),
    };
  };
};
