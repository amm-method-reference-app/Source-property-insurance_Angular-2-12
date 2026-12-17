'use strict';
// Seeds synthetic demo data. Refuses any datastore that already holds data.
// Demo passwords come from the DEMO_PASSWORD environment variable (never committed).
const { openDb } = require('./db');
const { Service } = require('./service');

function seed(db, password) {
  if (db.prepare('SELECT COUNT(*) n FROM users').get().n > 0) throw new Error('refusing to seed: database already holds data');
  if (!password || password.length < 8) throw new Error('set DEMO_PASSWORD (min 8 characters)');
  const svc = new Service(db);
  const roles = [['admin', 'admin'], ['uw1', 'underwriter'], ['uw2', 'underwriter'], ['agent1', 'agent'], ['agent2', 'agent'],
    ['adj1', 'adjuster'], ['adj2', 'adjuster'], ['view1', 'viewer'], ['view2', 'viewer'], ['agent3', 'agent']];
  for (const [u, r] of roles) svc.createUser({ username: u, fullName: 'Demo ' + u, role: r, password });
  const { token } = svc.login('admin', password);
  const types = ['house', 'condo', 'commercial'];
  const ids = [];
  const tx = db.transaction(() => {
    for (let i = 1; i <= 100; i++) {
      const r = svc.createCustomer(token, {
        fullName: `Customer ${String(i).padStart(3, '0')}`, email: `customer${i}@example.test`, phone: `555-01${String(i).padStart(2, '0')}`,
        address: `${i} Synthetic Lane`, propertyType: types[i % 3], yearBuilt: 1940 + (i % 80),
      });
      ids.push(r.propertyId);
    }
    const policyIds = [];
    for (let i = 0; i < 150; i++) {
      const limit = i % 25 === 0 ? '1500000.00' : String(150000 + (i % 10) * 25000) + '.00';
      policyIds.push(svc.bindPolicy(token, { propertyId: ids[i % 100], coverageLimit: limit, effectiveDate: '2026-01-01' }));
    }
    // Claims on bound policies only; reserves and payments stay consistent.
    let claims = 0;
    for (const p of policyIds) {
      if (p.status !== 'bound' || claims >= 120) continue;
      const c = svc.fileClaim(token, { policyId: p.policyId, lossDate: '2026-06-15', description: 'Synthetic water damage', reserve: '5000.00' });
      if (claims % 2 === 0) svc.payClaim(token, c.claimId, '1200.50');
      claims++;
    }
    // Billing: 40 invoices on bound policies; 20 paid in full, 10 partly paid.
    const bound = policyIds.filter((p) => p.status === 'bound').slice(0, 40);
    bound.forEach((p, i) => {
      const inv = svc.createInvoice(token, p.policyId);
      if (i < 20) svc.payInvoice(token, inv.invoiceId, (inv.amountCents / 100).toFixed(2));
      else if (i < 30) svc.payInvoice(token, inv.invoiceId, '100.00');
    });
    // Tasks and documents.
    const assignees = ['agent1', 'uw1', 'adj1', 'agent2'];
    for (let i = 0; i < 20; i++) {
      svc.createTask(token, { title: `Follow up ${i + 1}`, assignee: assignees[i % 4], dueDate: '2027-01-15', entity: 'policy', entityId: policyIds[i].policyId });
    }
    for (let i = 0; i < 15; i++) {
      svc.addDocument(token, { entity: 'policy', entityId: policyIds[i].policyId, title: `Inspection note ${i + 1}`, content: 'Synthetic inspection note. No real data.' });
    }
    svc.runJob(token, 'renewalreminders');
  });
  tx();
  return {
    users: db.prepare('SELECT COUNT(*) n FROM users').get().n,
    customers: db.prepare('SELECT COUNT(*) n FROM customers').get().n,
    policies: db.prepare('SELECT COUNT(*) n FROM policies').get().n,
    claims: db.prepare('SELECT COUNT(*) n FROM claims').get().n,
    payments: db.prepare('SELECT COUNT(*) n FROM payments').get().n,
    invoices: db.prepare('SELECT COUNT(*) n FROM invoices').get().n,
    receipts: db.prepare('SELECT COUNT(*) n FROM receipts').get().n,
    tasks: db.prepare('SELECT COUNT(*) n FROM tasks').get().n,
    documents: db.prepare('SELECT COUNT(*) n FROM documents').get().n,
    jobRuns: db.prepare('SELECT COUNT(*) n FROM job_runs').get().n,
    audit: db.prepare('SELECT COUNT(*) n FROM audit_log').get().n,
  };
}

if (require.main === module) {
  const file = process.env.INSURANCE_DB || './data/demo.sqlite';
  if (!/demo/i.test(file)) { console.error('refusing: database file name must contain "demo"'); process.exit(1); }
  const db = openDb(file);
  try { console.log(seed(db, process.env.DEMO_PASSWORD)); } catch (e) { console.error(e.message); process.exit(1); } finally { db.close(); }
}

module.exports = { seed };
