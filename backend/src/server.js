'use strict';
// REST API shared by all four Angular era clients. Binds to loopback only.
const express = require('express');
const { openDb } = require('./db');
const { Service, DomainError } = require('./service');

function createApp(service) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));
  // The Angular dev servers run on other loopback ports; allow only those origins.
  app.use((req, res, next) => {
    const origin = req.headers.origin || '';
    if (/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });

  const token = (req) => (req.headers.authorization || '').replace(/^Bearer /, '');
  const wrap = (fn) => (req, res) => {
    try {
      const out = fn(req, res);
      if (out !== undefined) res.json(out);
    } catch (e) {
      if (e instanceof DomainError) return res.status(e.status).json({ error: e.message });
      if (e && /UNIQUE|CHECK|FOREIGN KEY/.test(String(e.message))) return res.status(409).json({ error: 'data constraint violated' });
      console.error('unhandled', e.message);
      res.status(500).json({ error: 'internal error' });
    }
  };

  app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
  app.post('/api/login', wrap((req) => service.login(String(req.body.username || ''), String(req.body.password || ''))));
  app.post('/api/logout', wrap((req) => { service.logout(token(req)); return { ok: true }; }));
  app.get('/api/me', wrap((req) => service.authorize(token(req))));
  app.get('/api/customers', wrap((req) => service.listCustomers(token(req), String(req.query.q || ''), req.query.limit)));
  app.post('/api/customers', wrap((req, res) => { res.status(201); return service.createCustomer(token(req), req.body); }));
  app.post('/api/quotes', wrap((req) => service.quote(token(req), req.body)));
  app.post('/api/policies', wrap((req, res) => { res.status(201); return service.bindPolicy(token(req), req.body); }));
  app.get('/api/policies', wrap((req) => service.listPolicies(token(req), req.query.status)));
  app.post('/api/policies/:id/referral', wrap((req) => service.decideReferral(token(req), Number(req.params.id), req.body.decision)));
  app.post('/api/policies/:id/cancel', wrap((req) => service.cancelPolicy(token(req), Number(req.params.id))));
  app.get('/api/reports/policies.csv', (req, res) => {
    try {
      res.type('text/csv').send(service.policiesCsv(token(req)));
    } catch (e) {
      res.status(e.status || 500).json({ error: e.message });
    }
  });
  app.get('/api/claims', wrap((req) => service.listClaims(token(req))));
  app.post('/api/claims', wrap((req, res) => { res.status(201); return service.fileClaim(token(req), req.body); }));
  app.post('/api/claims/:id/payments', wrap((req) => service.payClaim(token(req), Number(req.params.id), req.body.amount)));
  app.get('/api/audit', wrap((req) => service.auditSearch(token(req), req.query.username)));
  const id = (req) => Number(req.params.id);
  app.post('/api/policies/:id/endorse', wrap((req) => service.endorsePolicy(token(req), id(req), req.body.coverageLimit)));
  app.post('/api/policies/:id/renew', wrap((req, res) => { res.status(201); return service.renewPolicy(token(req), id(req)); }));
  app.post('/api/policies/:id/reinstate', wrap((req) => service.reinstatePolicy(token(req), id(req))));
  app.get('/api/invoices', wrap((req) => service.listInvoices(token(req), req.query.status)));
  app.post('/api/invoices', wrap((req, res) => { res.status(201); return service.createInvoice(token(req), Number(req.body.policyId)); }));
  app.post('/api/invoices/:id/payments', wrap((req) => service.payInvoice(token(req), id(req), req.body.amount)));
  app.get('/api/tasks', wrap((req) => service.listTasks(token(req), req.query.mine === '1')));
  app.post('/api/tasks', wrap((req, res) => { res.status(201); return service.createTask(token(req), req.body); }));
  app.post('/api/tasks/:id/complete', wrap((req) => service.completeTask(token(req), id(req))));
  app.get('/api/documents', wrap((req) => service.listDocuments(token(req), req.query.entity, req.query.entityId)));
  app.get('/api/documents/:id', wrap((req) => service.getDocument(token(req), id(req))));
  app.post('/api/documents', wrap((req, res) => { res.status(201); return service.addDocument(token(req), req.body); }));
  app.get('/api/jobs', wrap((req) => ({ jobs: service.jobNames(), runs: service.listJobRuns(token(req)) })));
  app.post('/api/jobs/:name/run', wrap((req) => service.runJob(token(req), req.params.name)));
  app.get('/api/users', wrap((req) => service.listUsers(token(req))));
  app.post('/api/users/:id/active', wrap((req) => service.setUserActive(token(req), id(req), !!req.body.active)));
  app.post('/api/users/:id/reset-password', wrap((req) => service.resetPassword(token(req), id(req), req.body.newPassword)));
  app.post('/api/password', wrap((req) => service.changePassword(token(req), req.body.oldPassword, req.body.newPassword)));
  app.get('/api/dashboard', wrap((req) => service.dashboard(token(req))));
  app.get('/api/customers/:id', wrap((req) => service.getCustomer(token(req), id(req))));
  app.get('/api/policies/:id', wrap((req) => service.getPolicy(token(req), id(req))));
  return app;
}

if (require.main === module) {
  const file = process.env.INSURANCE_DB || './data/demo.sqlite';
  const port = Number(process.env.PORT || 3000);
  const db = openDb(file);
  const app = createApp(new Service(db));
  const server = app.listen(port, '127.0.0.1', () => console.log(`API on http://127.0.0.1:${port} using ${file}`));
  const stop = () => server.close(() => { db.close(); process.exit(0); });
  process.on('SIGINT', stop);
  process.on('SIGTERM', stop);
}

module.exports = { createApp };
