'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { openDb } = require('../src/db');
const { Service, DomainError, toCents } = require('../src/service');
const { seed } = require('../src/seed');
const { createApp } = require('../src/server');

const PW = 'Sample-Pass-1';
function fresh() {
  const db = openDb(':memory:');
  let now = new Date('2026-06-01T10:00:00Z');
  const svc = new Service(db, { clock: () => now });
  svc.createUser({ username: 'admin', fullName: 'A', role: 'admin', password: PW });
  svc.createUser({ username: 'viewer', fullName: 'V', role: 'viewer', password: PW });
  svc.createUser({ username: 'uw', fullName: 'U', role: 'underwriter', password: PW });
  svc.createUser({ username: 'adj', fullName: 'J', role: 'adjuster', password: PW });
  return { db, svc, advance: (min) => { now = new Date(now.getTime() + min * 60000); } };
}
const cust = (n = 1) => ({ fullName: 'Pat ' + n, email: `p${n}@example.test`, address: '1 Test St', propertyType: 'house', yearBuilt: 1970 });
const throwsStatus = (fn, status) => assert.throws(fn, (e) => e instanceof DomainError && e.status === status);

test('login verifies against the stored salt and hash', () => {
  const { svc, db } = fresh();
  const u = db.prepare("SELECT * FROM users WHERE username='admin'").get();
  assert.notStrictEqual(u.password_hash, PW);
  assert.ok(svc.login('admin', PW).token);
  throwsStatus(() => svc.login('admin', 'wrong-password'), 401);
});

test('lockout after repeated failures, then recovery after the lock window', () => {
  const { svc, advance } = fresh();
  for (let i = 0; i < 5; i++) throwsStatus(() => svc.login('viewer', 'bad-password'), 401);
  throwsStatus(() => svc.login('viewer', PW), 423);
  advance(16);
  assert.ok(svc.login('viewer', PW).token);
});

test('session expires and logout invalidates the token', () => {
  const { svc, advance } = fresh();
  const { token } = svc.login('admin', PW);
  svc.logout(token);
  throwsStatus(() => svc.authorize(token), 401);
  const t2 = svc.login('admin', PW).token;
  advance(31);
  throwsStatus(() => svc.authorize(t2), 401);
});

test('authorization is enforced and denial is audited', () => {
  const { svc } = fresh();
  const v = svc.login('viewer', PW).token;
  throwsStatus(() => svc.createCustomer(v, cust()), 403);
  const a = svc.login('admin', PW).token;
  assert.ok(svc.auditSearch(a, 'viewer').some((r) => r.outcome === 'denied'));
  throwsStatus(() => svc.auditSearch(v), 403);
});

test('customer validation and duplicate email', () => {
  const { svc } = fresh();
  const t = svc.login('admin', PW).token;
  svc.createCustomer(t, cust());
  throwsStatus(() => svc.createCustomer(t, cust()), 409);
  throwsStatus(() => svc.createCustomer(t, { ...cust(2), email: 'nope' }), 400);
  throwsStatus(() => svc.createCustomer(t, { ...cust(3), yearBuilt: 1700 }), 400);
  throwsStatus(() => svc.createCustomer(t, { ...cust(4), propertyType: 'castle' }), 400);
});

test('money parsing rejects bad values and uses integer cents', () => {
  assert.strictEqual(toCents('10.05'), 1005);
  assert.strictEqual(toCents('0.1'), 10);
  assert.throws(() => toCents('1.234'), DomainError);
  assert.throws(() => toCents('-5'), DomainError);
  assert.throws(() => toCents(NaN), DomainError);
});

test('quote rating applies the 25% surcharge to buildings over 50 years old', () => {
  const { svc } = fresh();
  const t = svc.login('admin', PW).token;
  const { propertyId } = svc.createCustomer(t, cust()); // built 1970, age 56 in 2026
  assert.strictEqual(svc.quote(t, { propertyId, coverageLimit: '200000.00' }).premiumCents, 87500);
});

test('policy lifecycle: bind, refer, decide, cancel', () => {
  const { svc } = fresh();
  const t = svc.login('admin', PW).token;
  const uw = svc.login('uw', PW).token;
  const { propertyId } = svc.createCustomer(t, { ...cust(), yearBuilt: 2010 });
  const normal = svc.bindPolicy(t, { propertyId, coverageLimit: '200000.00', effectiveDate: '2026-01-01' });
  assert.strictEqual(normal.status, 'bound');
  assert.strictEqual(svc.quote(t, { propertyId, coverageLimit: '200000.00' }).premiumCents, 70000);
  const big = svc.bindPolicy(t, { propertyId, coverageLimit: '2000000.00', effectiveDate: '2026-01-01' });
  assert.strictEqual(big.status, 'referred');
  throwsStatus(() => svc.cancelPolicy(t, big.policyId), 409);
  throwsStatus(() => svc.decideReferral(t, big.policyId, 'approve'), 403);
  assert.strictEqual(svc.decideReferral(uw, big.policyId, 'approve').status, 'bound');
  throwsStatus(() => svc.decideReferral(uw, big.policyId, 'approve'), 409);
  assert.strictEqual(svc.cancelPolicy(t, big.policyId).status, 'cancelled');
});

test('claims: only on bound policies within the period; payments cannot exceed reserve', () => {
  const { svc, db } = fresh();
  const t = svc.login('admin', PW).token;
  const adj = svc.login('adj', PW).token;
  const { propertyId } = svc.createCustomer(t, cust());
  const p = svc.bindPolicy(t, { propertyId, coverageLimit: '100000.00', effectiveDate: '2026-01-01' });
  throwsStatus(() => svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2025-01-01', description: 'x', reserve: '100.00' }), 400);
  throwsStatus(() => svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2026-03-01', description: 'x', reserve: '999999.00' }), 400);
  const c = svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2026-03-01', description: 'Hail', reserve: '1000.00' });
  svc.payClaim(adj, c.claimId, '600.00');
  throwsStatus(() => svc.payClaim(adj, c.claimId, '500.00'), 409);
  throwsStatus(() => svc.payClaim(adj, c.claimId, '0'), 400);
  const row = db.prepare('SELECT paid_cents FROM claims WHERE id=?').get(c.claimId);
  assert.strictEqual(row.paid_cents, 60000);
  assert.strictEqual(db.prepare('SELECT COUNT(*) n FROM payments').get().n, 1);
  svc.cancelPolicy(t, p.policyId);
  throwsStatus(() => svc.fileClaim(adj, { policyId: p.policyId, lossDate: '2026-03-01', description: 'x', reserve: '100.00' }), 409);
});

test('transaction rollback: injected failure leaves no partial customer', () => {
  const { svc, db } = fresh();
  const t = svc.login('admin', PW).token;
  db.exec("CREATE TRIGGER fail_prop BEFORE INSERT ON properties BEGIN SELECT RAISE(ABORT,'injected'); END;");
  assert.throws(() => svc.createCustomer(t, cust()));
  assert.strictEqual(db.prepare('SELECT COUNT(*) n FROM customers').get().n, 0);
});

test('database constraint rejects overpaid claim written directly', () => {
  const { svc, db } = fresh();
  const t = svc.login('admin', PW).token;
  const { propertyId } = svc.createCustomer(t, cust());
  const p = svc.bindPolicy(t, { propertyId, coverageLimit: '100000.00', effectiveDate: '2026-01-01' });
  assert.throws(() => db.prepare("INSERT INTO claims (policy_id,loss_date,description,status,reserve_cents,paid_cents) VALUES (?,?,?,?,?,?)")
    .run(p.policyId, '2026-03-01', 'x', 'open', 100, 200));
});

test('CSV escapes commas, quotes and newlines', () => {
  const { svc, db } = fresh();
  const t = svc.login('admin', PW).token;
  const { propertyId } = svc.createCustomer(t, cust());
  svc.bindPolicy(t, { propertyId, coverageLimit: '100000.00', effectiveDate: '2026-01-01' });
  db.prepare("UPDATE policies SET policy_no = 'A,\"B\"\nC'").run();
  const csv = svc.policiesCsv(t);
  assert.ok(csv.includes('"A,""B""\nC"'));
});

test('seed meets scale targets, is consistent and refuses a second run', () => {
  const db = openDb(':memory:');
  const counts = seed(db, PW);
  assert.ok(counts.customers >= 100 && counts.policies >= 150 && counts.users >= 10);
  assert.ok(counts.claims + counts.payments + counts.policies >= 300);
  const bad = db.prepare('SELECT COUNT(*) n FROM claims WHERE paid_cents > reserve_cents').get().n;
  assert.strictEqual(bad, 0);
  assert.throws(() => seed(db, PW), /already holds data/);
});

test('HTTP API end to end on loopback', async () => {
  const { svc } = fresh();
  const server = createApp(svc).listen(0, '127.0.0.1');
  await new Promise((r) => server.once('listening', r));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const call = async (path, opts = {}, token) => {
    const res = await fetch(base + path, { ...opts, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) } });
    return { status: res.status, body: await res.json().catch(() => null) };
  };
  try {
    assert.strictEqual((await call('/customers')).status, 401);
    const login = await call('/login', { method: 'POST', body: JSON.stringify({ username: 'admin', password: PW }) });
    assert.strictEqual(login.status, 200);
    const t = login.body.token;
    const created = await call('/customers', { method: 'POST', body: JSON.stringify(cust()) }, t);
    assert.strictEqual(created.status, 201);
    const list = await call('/customers?q=Pat', {}, t);
    assert.strictEqual(list.body.length, 1);
    const v = (await call('/login', { method: 'POST', body: JSON.stringify({ username: 'viewer', password: PW }) })).body.token;
    assert.strictEqual((await call('/customers', { method: 'POST', body: JSON.stringify(cust(2)) }, v)).status, 403);
  } finally {
    server.close();
  }
});
