'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { openDb } = require('../src/db');
const { Service, DomainError } = require('../src/service');

const PW = 'Sample-Pass-1';
function fresh(start = '2026-06-01T10:00:00Z') {
  const db = openDb(':memory:');
  let now = new Date(start);
  const svc = new Service(db, { clock: () => now });
  for (const [u, r] of [['admin', 'admin'], ['agent', 'agent'], ['uw', 'underwriter'], ['adj', 'adjuster'], ['viewer', 'viewer']]) {
    svc.createUser({ username: u, fullName: u, role: r, password: PW });
  }
  const login = (u) => svc.login(u, PW).token;
  const setNow = (iso) => { now = new Date(iso); };
  return { db, svc, login, setNow };
}
const status = (fn, code) => assert.throws(fn, (e) => e instanceof DomainError && e.status === code);
function bound(svc, t, limit = '200000.00', eff = '2026-01-01', n = 1) {
  const c = svc.createCustomer(t, { fullName: 'P' + n, email: `p${n}@example.test`, address: '1 St', propertyType: 'house', yearBuilt: 2000 });
  return { ...c, ...svc.bindPolicy(t, { propertyId: c.propertyId, coverageLimit: limit, effectiveDate: eff }) };
}

test('endorsement reprices, and refuses limits below open reserves or above referral limit', () => {
  const { svc, login } = fresh();
  const a = login('admin'), adj = login('adj');
  const p = bound(svc, a);
  assert.strictEqual(svc.endorsePolicy(a, p.policyId, '300000.00').premiumCents, 105000);
  svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2026-03-01', description: 'x', reserve: '50000.00' });
  status(() => svc.endorsePolicy(a, p.policyId, '40000.00'), 409);
  status(() => svc.endorsePolicy(a, p.policyId, '2000000.00'), 409);
  status(() => svc.endorsePolicy(login('viewer'), p.policyId, '1000.00'), 403);
});

test('renewal window, duplicate guard and new term dates', () => {
  const { svc, login, setNow } = fresh();
  const a = login('admin');
  const p = bound(svc, a);
  status(() => svc.renewPolicy(a, p.policyId), 409); // expiry 2027-01-01 is more than 60 days away
  setNow('2026-12-01T00:00:00Z');
  const t = login('admin');
  const r = svc.renewPolicy(t, p.policyId);
  assert.ok(r.policyNo.startsWith('POL-'));
  status(() => svc.renewPolicy(t, p.policyId), 409);
});

test('reinstatement only for requested cancellations inside the period', () => {
  const { svc, login, setNow } = fresh();
  const a = login('admin'), uw = login('uw');
  const p = bound(svc, a);
  status(() => svc.reinstatePolicy(uw, p.policyId), 409); // not cancelled
  svc.cancelPolicy(a, p.policyId);
  status(() => svc.reinstatePolicy(a, p.policyId), 403); // admin lacks policy.refer
  assert.strictEqual(svc.reinstatePolicy(uw, p.policyId).status, 'bound');
  svc.cancelPolicy(a, p.policyId);
  setNow('2027-03-01T00:00:00Z');
  status(() => svc.reinstatePolicy(login('uw'), p.policyId), 409);
});

test('invoices: one per policy, partial and full payment, overpay refused, DB CHECK holds', () => {
  const { svc, db, login } = fresh();
  const a = login('admin');
  const p = bound(svc, a);
  const inv = svc.createInvoice(a, p.policyId);
  status(() => svc.createInvoice(a, p.policyId), 409);
  assert.strictEqual(svc.payInvoice(a, inv.invoiceId, '100.00').balanceCents, inv.amountCents - 10000);
  status(() => svc.payInvoice(a, inv.invoiceId, '99999999.00'), 409);
  svc.payInvoice(a, inv.invoiceId, (inv.amountCents - 10000) / 100 + '');
  assert.strictEqual(svc.listInvoices(a, 'paid').length, 1);
  status(() => svc.payInvoice(a, inv.invoiceId, '1.00'), 409);
  assert.strictEqual(db.prepare('SELECT COUNT(*) n FROM receipts').get().n, 2);
  assert.throws(() => db.prepare('UPDATE invoices SET paid_cents = amount_cents + 1').run());
  status(() => svc.createInvoice(login('adj'), p.policyId), 403);
});

test('tasks: assignee rules and completion', () => {
  const { svc, login } = fresh();
  const a = login('admin'), ag = login('agent');
  const t = svc.createTask(a, { title: 'Call customer', assignee: 'agent' });
  status(() => svc.createTask(a, { title: 'x', assignee: 'nobody' }), 404);
  status(() => svc.completeTask(login('adj'), t.taskId), 403);
  assert.strictEqual(svc.completeTask(ag, t.taskId).status, 'done');
  status(() => svc.completeTask(ag, t.taskId), 409);
  assert.strictEqual(svc.listTasks(ag, true).length, 1);
});

test('documents: stored per entity, size and entity checks', () => {
  const { svc, login } = fresh();
  const a = login('admin');
  const p = bound(svc, a);
  const d = svc.addDocument(a, { entity: 'policy', entityId: p.policyId, title: 'Letter', content: 'Dear customer' });
  assert.strictEqual(svc.getDocument(login('viewer'), d.documentId).content, 'Dear customer');
  assert.strictEqual(svc.listDocuments(a, 'policy', p.policyId).length, 1);
  status(() => svc.addDocument(a, { entity: 'policy', entityId: 9999, title: 't', content: 'x' }), 404);
  status(() => svc.addDocument(a, { entity: 'dog', entityId: 1, title: 't', content: 'x' }), 400);
  status(() => svc.addDocument(a, { entity: 'policy', entityId: p.policyId, title: 't', content: 'x'.repeat(20001) }), 400);
});

test('batch jobs: expire, invoice, close claims, reminders; reruns are idempotent and logged', () => {
  const { svc, db, login, setNow } = fresh();
  const a = login('admin'), adj = login('adj');
  const p = bound(svc, a);
  assert.strictEqual(svc.runJob(a, 'invoice').affected, 1);
  assert.strictEqual(svc.runJob(a, 'invoice').affected, 0);
  const c = svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2026-03-01', description: 'x', reserve: '100.00' });
  svc.payClaim(adj, c.claimId, '100.00');
  assert.strictEqual(svc.runJob(a, 'closeclaims').affected, 1);
  setNow('2026-12-01T00:00:00Z');
  const t = login('admin');
  assert.strictEqual(svc.runJob(t, 'renewalreminders').affected, 1);
  assert.strictEqual(svc.runJob(t, 'renewalreminders').affected, 0);
  setNow('2027-02-01T00:00:00Z');
  const t2 = login('admin');
  assert.strictEqual(svc.runJob(t2, 'expire').affected, 1);
  status(() => svc.runJob(t2, 'nope'), 404);
  status(() => svc.runJob(login('agent'), 'expire'), 403);
  assert.ok(db.prepare('SELECT COUNT(*) n FROM job_runs').get().n >= 6);
  assert.strictEqual(svc.listJobRuns(t2)[0].outcome, 'ok');
});

test('failed job rolls back its changes and is logged as failed', () => {
  const { svc, db, login } = fresh();
  const a = login('admin');
  bound(svc, a);
  db.exec("CREATE TRIGGER boom BEFORE INSERT ON invoices BEGIN SELECT RAISE(ABORT,'injected'); END;");
  status(() => svc.runJob(a, 'invoice'), 500);
  assert.strictEqual(db.prepare('SELECT COUNT(*) n FROM invoices').get().n, 0);
  assert.strictEqual(db.prepare("SELECT outcome FROM job_runs ORDER BY id DESC LIMIT 1").get().outcome, 'failed');
});

test('user admin: disable ends sessions, reset password, self-protection, change password', () => {
  const { svc, login } = fresh();
  const a = login('admin');
  const users = svc.listUsers(a);
  const agent = users.find((u) => u.username === 'agent');
  const agTok = login('agent');
  svc.setUserActive(a, agent.id, false);
  status(() => svc.authorize(agTok), 401);
  status(() => svc.login('agent', PW), 401);
  svc.setUserActive(a, agent.id, true);
  svc.resetPassword(a, agent.id, 'Brand-New-Pass-9');
  assert.ok(svc.login('agent', 'Brand-New-Pass-9').token);
  const self = users.find((u) => u.username === 'admin');
  status(() => svc.setUserActive(a, self.id, false), 409);
  status(() => svc.listUsers(login('viewer')), 403);
  const v = login('viewer');
  status(() => svc.changePassword(v, 'wrong-old-pass', 'Another-Pass-77'), 403);
  svc.changePassword(v, PW, 'Another-Pass-77');
  assert.ok(svc.login('viewer', 'Another-Pass-77').token);
});

test('dashboard counts reflect state', () => {
  const { svc, login } = fresh();
  const a = login('admin');
  const p = bound(svc, a);
  svc.createInvoice(a, p.policyId);
  const d = svc.dashboard(a);
  assert.strictEqual(d.boundPolicies, 1);
  assert.ok(d.outstandingCents > 0);
});

test('detail views return linked data, 404 for unknown ids, 401 without a session', () => {
  const { svc, login } = fresh();
  const a = login('admin');
  const p = bound(svc, a);
  svc.fileClaim(login('adj'), { policyId: p.policyId, lossDate: '2026-03-01', description: 'x', reserve: '1000.00' });
  svc.createInvoice(a, p.policyId);
  const c = svc.getCustomer(a, p.customerId);
  assert.strictEqual(c.properties.length, 1);
  assert.strictEqual(c.policies.length, 1);
  const pol = svc.getPolicy(a, p.policyId);
  assert.strictEqual(pol.claims.length, 1);
  assert.strictEqual(pol.invoices.length, 1);
  status(() => svc.getCustomer(a, 99999), 404);
  status(() => svc.getPolicy(a, 99999), 404);
  status(() => svc.getPolicy('bad-token', p.policyId), 401);
});
