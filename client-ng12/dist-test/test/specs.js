"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Node-run specs (no browser). Mirrors client-ng4 specs; ApiService is exercised through
// HttpClient + AuthInterceptor using a hand-rolled HttpHandler backend.
const forms_1 = require("@angular/forms");
const http_1 = require("@angular/common/http");
const rxjs_1 = require("rxjs");
const assert = require("assert");
const money_1 = require("../src/app/core/money");
const report_summary_1 = require("../src/app/core/report-summary");
const csv_1 = require("../src/app/core/csv");
const validators_1 = require("../src/app/core/validators");
const session_service_1 = require("../src/app/core/session.service");
const auth_interceptor_1 = require("../src/app/core/auth.interceptor");
const api_error_1 = require("../src/app/core/api-error");
const permission_guard_1 = require("../src/app/core/permission.guard");
const api_service_1 = require("../src/app/core/api.service");
const permissions_1 = require("../src/app/core/permissions");
const workflow_1 = require("../src/app/core/workflow");
const results = [];
function it(name, fn) {
    try {
        fn();
        results.push({ name, ok: true });
    }
    catch (e) {
        results.push({ name, ok: false, err: String(e.message) });
    }
}
const user = { id: 1, username: 'a', fullName: 'A', role: 'admin' };
it('parseMoneyToCents accepts valid and rejects invalid', () => {
    assert.strictEqual(money_1.parseMoneyToCents('10.05'), 1005);
    assert.strictEqual(money_1.parseMoneyToCents('0.1'), 10);
    assert.strictEqual(money_1.parseMoneyToCents('12'), 1200);
    assert.strictEqual(money_1.parseMoneyToCents('1.234'), null);
    assert.strictEqual(money_1.parseMoneyToCents('-5'), null);
    assert.strictEqual(money_1.parseMoneyToCents(''), null);
});
it('formatCents groups thousands and pads', () => {
    assert.strictEqual(money_1.formatCents(123456789), '1,234,567.89');
    assert.strictEqual(money_1.formatCents(5), '0.05');
    assert.strictEqual(money_1.formatCents(-250), '-2.50');
});
it('csvEscape quotes commas, quotes and newlines', () => {
    assert.strictEqual(csv_1.csvEscape('a,b'), '"a,b"');
    assert.strictEqual(csv_1.csvEscape('say "hi"'), '"say ""hi"""');
    assert.strictEqual(csv_1.csvEscape('x\ny'), '"x\ny"');
    assert.strictEqual(csv_1.csvEscape(null), '');
    assert.strictEqual(csv_1.toCsv(['a', 'b'], [['1', 'x,y']]), 'a,b\n1,"x,y"\n');
});
it('moneyValidator', () => {
    assert.strictEqual(validators_1.moneyValidator(new forms_1.FormControl('100.00')), null);
    assert.deepStrictEqual(validators_1.moneyValidator(new forms_1.FormControl('0')), { money: true });
    assert.deepStrictEqual(validators_1.moneyValidator(new forms_1.FormControl('abc')), { money: true });
});
it('yearValidator and dateValidator', () => {
    assert.strictEqual(validators_1.yearValidator(new forms_1.FormControl('1999')), null);
    assert.deepStrictEqual(validators_1.yearValidator(new forms_1.FormControl('1700')), { year: true });
    assert.deepStrictEqual(validators_1.yearValidator(new forms_1.FormControl('2999')), { year: true });
    assert.strictEqual(validators_1.dateValidator(new forms_1.FormControl('2026-02-28')), null);
    assert.deepStrictEqual(validators_1.dateValidator(new forms_1.FormControl('2026-02-30')), { date: true });
    assert.deepStrictEqual(validators_1.dateValidator(new forms_1.FormControl('28/02/2026')), { date: true });
});
it('SessionService tracks user, roles and clears', () => {
    const s = new session_service_1.SessionService();
    let last = 'unset';
    s.user$.subscribe(u => { last = u; });
    assert.strictEqual(s.isLoggedIn, false);
    s.start('tok', { id: 1, username: 'a', fullName: 'A', role: 'agent' });
    assert.strictEqual(s.isLoggedIn, true);
    assert.strictEqual(s.can('agent', 'admin'), true);
    assert.strictEqual(s.can('admin'), false);
    s.clear();
    assert.strictEqual(last, null);
    assert.strictEqual(s.token, null);
    assert.strictEqual(s.can('agent'), false);
});
// A fake HttpHandler that records requests and answers or fails.
function handler(respond) {
    const seen = [];
    const h = {
        handle(req) {
            seen.push(req);
            const r = respond(req);
            return r instanceof http_1.HttpErrorResponse ? rxjs_1.throwError(r) : rxjs_1.of(r);
        }
    };
    return { h, seen };
}
it('interceptor adds bearer token to API calls only', () => {
    const s = new session_service_1.SessionService();
    s.start('abc', user);
    const { h, seen } = handler(() => new http_1.HttpResponse({ status: 200, body: [] }));
    const i = new auth_interceptor_1.AuthInterceptor(s);
    i.intercept(new http_1.HttpRequest('GET', 'http://127.0.0.1:3000/api/claims'), h).subscribe();
    i.intercept(new http_1.HttpRequest('GET', 'http://other.test/x'), h).subscribe();
    assert.strictEqual(seen[0].headers.get('Authorization'), 'Bearer abc');
    assert.strictEqual(seen[1].headers.get('Authorization'), null);
});
it('interceptor maps 401 to ApiError and clears the session', () => {
    const s = new session_service_1.SessionService();
    s.start('abc', user);
    const { h } = handler(() => new http_1.HttpErrorResponse({ status: 401, error: { error: 'session missing or expired' } }));
    let err = null;
    new auth_interceptor_1.AuthInterceptor(s).intercept(new http_1.HttpRequest('GET', 'http://127.0.0.1:3000/api/claims'), h).subscribe({ error: e => { err = e; } });
    assert.ok(err instanceof api_error_1.ApiError);
    assert.strictEqual(err.status, 401);
    assert.strictEqual(err.message, 'session missing or expired');
    assert.strictEqual(s.isLoggedIn, false);
});
it('interceptor reports an unreachable server with a safe message', () => {
    const s = new session_service_1.SessionService();
    const { h } = handler(() => new http_1.HttpErrorResponse({ status: 0, error: new Error('net') }));
    let err = null;
    new auth_interceptor_1.AuthInterceptor(s).intercept(new http_1.HttpRequest('GET', 'http://127.0.0.1:3000/api/policies'), h).subscribe({ error: e => { err = e; } });
    assert.strictEqual(err.message, 'Cannot reach the server');
});
it('interceptor falls back for a non-JSON error body', () => {
    const s = new session_service_1.SessionService();
    const { h } = handler(() => new http_1.HttpErrorResponse({ status: 500, error: '<html>boom</html>' }));
    let err = null;
    new auth_interceptor_1.AuthInterceptor(s).intercept(new http_1.HttpRequest('GET', 'http://127.0.0.1:3000/api/policies'), h).subscribe({ error: e => { err = e; } });
    assert.strictEqual(err.message, 'Unexpected server response');
});
// ---- widened feature specs: ApiService routes, permissions and workflow helpers ----
function apiWith(body) {
    const { h, seen } = handler(() => new http_1.HttpResponse({ status: 200, body }));
    return { api: new api_service_1.ApiService(new http_1.HttpClient(h)), seen };
}
function last(seen) { return seen[seen.length - 1]; }
const T = 'http://127.0.0.1:3000/api';
it('ApiService policy actions use the right verbs, URLs and bodies', () => {
    const { api, seen } = apiWith({});
    api.policy(7).subscribe();
    assert.strictEqual(last(seen).method + ' ' + last(seen).url, 'GET ' + T + '/policies/7');
    api.endorse(7, '300000.00').subscribe();
    assert.strictEqual(last(seen).url, T + '/policies/7/endorse');
    assert.deepStrictEqual(last(seen).body, { coverageLimit: '300000.00' });
    api.renew(7).subscribe();
    assert.strictEqual(last(seen).url, T + '/policies/7/renew');
    api.reinstate(7).subscribe();
    assert.strictEqual(last(seen).url, T + '/policies/7/reinstate');
    assert.strictEqual(last(seen).method, 'POST');
});
it('ApiService billing methods', () => {
    const { api, seen } = apiWith([]);
    api.invoices().subscribe();
    assert.strictEqual(last(seen).params.has('status'), false);
    api.invoices('open').subscribe();
    assert.strictEqual(last(seen).params.get('status'), 'open');
    api.createInvoice(4).subscribe();
    assert.deepStrictEqual(last(seen).body, { policyId: 4 });
    api.payInvoice(9, '12.50').subscribe();
    assert.strictEqual(last(seen).url, T + '/invoices/9/payments');
    assert.deepStrictEqual(last(seen).body, { amount: '12.50' });
});
it('ApiService task and document methods', () => {
    const { api, seen } = apiWith([]);
    api.tasks(true).subscribe();
    assert.strictEqual(last(seen).params.get('mine'), '1');
    api.tasks(false).subscribe();
    assert.strictEqual(last(seen).params.has('mine'), false);
    api.createTask({ title: 't', assignee: '', dueDate: '', entity: '', entityId: '' }).subscribe();
    assert.strictEqual(last(seen).url, T + '/tasks');
    api.completeTask(3).subscribe();
    assert.strictEqual(last(seen).url, T + '/tasks/3/complete');
    api.documents('policy', 12).subscribe();
    assert.strictEqual(last(seen).params.get('entity'), 'policy');
    assert.strictEqual(last(seen).params.get('entityId'), '12');
    api.document(5).subscribe();
    assert.strictEqual(last(seen).url, T + '/documents/5');
    api.addDocument({ entity: 'claim', entityId: 2, title: 'x', content: 'y' }).subscribe();
    assert.deepStrictEqual(last(seen).body, { entity: 'claim', entityId: 2, title: 'x', content: 'y' });
});
it('ApiService admin, account and dashboard methods', () => {
    const { api, seen } = apiWith({});
    api.jobs().subscribe();
    assert.strictEqual(last(seen).url, T + '/jobs');
    api.runJob('expire').subscribe();
    assert.strictEqual(last(seen).url, T + '/jobs/expire/run');
    api.runJob('a b').subscribe();
    assert.strictEqual(last(seen).url, T + '/jobs/a%20b/run');
    api.users().subscribe();
    assert.strictEqual(last(seen).url, T + '/users');
    api.setUserActive(3, false).subscribe();
    assert.deepStrictEqual(last(seen).body, { active: false });
    api.resetPassword(3, 'newpass123').subscribe();
    assert.strictEqual(last(seen).url, T + '/users/3/reset-password');
    assert.deepStrictEqual(last(seen).body, { newPassword: 'newpass123' });
    api.changePassword('old', 'new12345').subscribe();
    assert.deepStrictEqual(last(seen).body, { oldPassword: 'old', newPassword: 'new12345' });
    api.dashboard().subscribe();
    assert.strictEqual(last(seen).url, T + '/dashboard');
});
it('permissions mirror the role table and build the menu', () => {
    assert.strictEqual(permissions_1.hasPermission('admin', 'job.run'), true);
    assert.strictEqual(permissions_1.hasPermission('admin', 'policy.refer'), false);
    assert.strictEqual(permissions_1.hasPermission('underwriter', 'policy.refer'), true);
    assert.strictEqual(permissions_1.hasPermission('viewer', 'task.write'), false);
    assert.strictEqual(permissions_1.hasPermission(null, 'task.write'), false);
    const paths = (r) => permissions_1.menuFor(r).map(m => m.path);
    assert.ok(paths('admin').includes('/jobs') && paths('admin').includes('/users') && paths('admin').includes('/audit'));
    assert.ok(!paths('agent').includes('/jobs') && !paths('viewer').includes('/audit'));
    assert.deepStrictEqual(permissions_1.menuFor(null), []);
});
it('policyActions follows status, role and dates', () => {
    assert.deepStrictEqual(workflow_1.policyActions('bound', 'agent', '2027-12-01', '2026-12-16'), ['endorse', 'cancel', 'invoice']);
    assert.deepStrictEqual(workflow_1.policyActions('bound', 'admin', '2027-01-10', '2026-12-16'), ['endorse', 'renew', 'cancel', 'invoice']);
    assert.deepStrictEqual(workflow_1.policyActions('bound', 'viewer', '2027-01-10', '2026-12-16'), []);
    assert.deepStrictEqual(workflow_1.policyActions('referred', 'underwriter', '2027-12-01', '2026-12-16'), ['approve', 'decline']);
    assert.deepStrictEqual(workflow_1.policyActions('referred', 'admin', '2027-12-01', '2026-12-16'), []);
    assert.deepStrictEqual(workflow_1.policyActions('cancelled', 'underwriter', '2027-12-01', '2026-12-16'), ['reinstate']);
    assert.deepStrictEqual(workflow_1.policyActions('cancelled', 'underwriter', '2026-01-01', '2026-12-16'), []);
});
it('daysBetween, invoiceBalance, totalOutstanding and checkPayment', () => {
    assert.strictEqual(workflow_1.daysBetween('2026-12-16', '2027-01-15'), 30);
    assert.strictEqual(workflow_1.daysBetween('2026-12-16', '2026-12-10'), -6);
    const open = { amountCents: 10000, paidCents: 2500, status: 'open' };
    assert.strictEqual(workflow_1.invoiceBalance(open), 7500);
    assert.strictEqual(workflow_1.invoiceBalance({ amountCents: 100, paidCents: 300 }), 0);
    assert.strictEqual(workflow_1.checkPayment(open, 7500), null);
    assert.strictEqual(workflow_1.checkPayment(open, 7501), 'Payment exceeds the balance of 75.00');
    assert.strictEqual(workflow_1.checkPayment(open, null), 'Enter a positive amount');
    assert.strictEqual(workflow_1.checkPayment(open, 0), 'Enter a positive amount');
    assert.strictEqual(workflow_1.checkPayment(Object.assign(Object.assign({}, open), { status: 'paid' }), 100), 'Invoice is paid');
    const rows = [
        { id: 1, policyNo: 'P1', amountCents: 10000, paidCents: 2500, dueDate: 'd', status: 'open' },
        { id: 2, policyNo: 'P2', amountCents: 500, paidCents: 500, dueDate: 'd', status: 'paid' },
        { id: 3, policyNo: 'P3', amountCents: 900, paidCents: 0, dueDate: 'd', status: 'open' }
    ];
    assert.strictEqual(workflow_1.totalOutstanding(rows), 8400);
});
const mkTask = (id, status, due, assignee = 'a') => ({ id, title: 't' + id, entity: null, entityId: null, assignee, dueDate: due, status });
it('task helpers: overdue, sort and completion rights', () => {
    assert.strictEqual(workflow_1.isOverdue(mkTask(1, 'open', '2026-12-01'), '2026-12-16'), true);
    assert.strictEqual(workflow_1.isOverdue(mkTask(1, 'open', '2026-12-16'), '2026-12-16'), false);
    assert.strictEqual(workflow_1.isOverdue(mkTask(1, 'done', '2026-12-01'), '2026-12-16'), false);
    assert.strictEqual(workflow_1.isOverdue(mkTask(1, 'open', null), '2026-12-16'), false);
    const sorted = workflow_1.sortTasks([mkTask(1, 'done', '2026-01-01'), mkTask(2, 'open', null), mkTask(3, 'open', '2026-02-01'), mkTask(4, 'open', '2026-02-01')]);
    assert.deepStrictEqual(sorted.map(t => t.id), [3, 4, 2, 1]);
    assert.strictEqual(workflow_1.canCompleteTask(mkTask(1, 'open', null, 'a'), 'a', 'agent'), true);
    assert.strictEqual(workflow_1.canCompleteTask(mkTask(1, 'open', null, 'a'), 'b', 'agent'), false);
    assert.strictEqual(workflow_1.canCompleteTask(mkTask(1, 'open', null, 'a'), 'b', 'admin'), true);
    assert.strictEqual(workflow_1.canCompleteTask(mkTask(1, 'done', null, 'a'), 'a', 'agent'), false);
    assert.strictEqual(workflow_1.canCompleteTask(mkTask(1, 'open', null, 'a'), 'a', 'viewer'), false);
});
it('summarizeJobs aggregates runs per job', () => {
    const runs = [
        { id: 3, job: 'expire', startedAt: '2026-12-03T00:00:00Z', affected: 4, outcome: 'ok', detail: null },
        { id: 2, job: 'expire', startedAt: '2026-12-02T00:00:00Z', affected: 1, outcome: 'failed', detail: 'x' },
        { id: 1, job: 'invoice', startedAt: '2026-12-01T00:00:00Z', affected: 9, outcome: 'ok', detail: null }
    ];
    const s = workflow_1.summarizeJobs(['expire', 'invoice', 'closeclaims'], runs);
    assert.deepStrictEqual(s[0], { job: 'expire', runs: 2, failures: 1, lastRun: '2026-12-03T00:00:00Z', lastAffected: 4 });
    assert.strictEqual(s[1].lastAffected, 9);
    assert.deepStrictEqual(s[2], { job: 'closeclaims', runs: 0, failures: 0, lastRun: null, lastAffected: 0 });
});
it('passwordProblems, dashboardTiles, cleanDocumentText and todayIso', () => {
    assert.deepStrictEqual(workflow_1.passwordProblems('abc12345', 'abc12345', 'old'), []);
    assert.deepStrictEqual(workflow_1.passwordProblems('short1', 'short1'), ['At least 8 characters']);
    assert.ok(workflow_1.passwordProblems('onlyletters', 'onlyletters').includes('Use letters and digits'));
    assert.ok(workflow_1.passwordProblems('abc12345', 'abc12346').includes('Confirmation does not match'));
    assert.ok(workflow_1.passwordProblems('abc12345', 'abc12345', 'abc12345').includes('Must differ from the current password'));
    const tiles = workflow_1.dashboardTiles({ customers: 1, boundPolicies: 2, referredPolicies: 3, openClaims: 4, outstandingCents: 123456, openTasks: 6 });
    assert.strictEqual(tiles.length, 6);
    assert.strictEqual(tiles[4].value, '1,234.56');
    assert.strictEqual(tiles[4].link, '/billing');
    assert.strictEqual(workflow_1.cleanDocumentText('a\r\nb\rc\u0000d\te'), 'a\nb\ncd\te');
    assert.strictEqual(workflow_1.cleanDocumentText('<script>x</script>'), '<script>x</script>');
    assert.strictEqual(workflow_1.todayIso(new Date('2026-12-16T23:59:59Z')), '2026-12-16');
});
it('ApiService customer detail URL', () => {
    const { api, seen } = apiWith({});
    api.customer(21).subscribe();
    assert.strictEqual(last(seen).method + ' ' + last(seen).url, 'GET ' + T + '/customers/21');
});
it('paginate clamps pages and slices rows', () => {
    const rows = [1, 2, 3, 4, 5, 6, 7];
    assert.deepStrictEqual(workflow_1.paginate(rows, 1, 3), { items: [1, 2, 3], page: 1, pages: 3, total: 7 });
    assert.deepStrictEqual(workflow_1.paginate(rows, 3, 3).items, [7]);
    assert.strictEqual(workflow_1.paginate(rows, 99, 3).page, 3);
    assert.strictEqual(workflow_1.paginate(rows, -4, 3).page, 1);
    assert.strictEqual(workflow_1.paginate(rows, NaN, 3).page, 1);
    assert.deepStrictEqual(workflow_1.paginate([], 1, 10), { items: [], page: 1, pages: 1, total: 0 });
});
it('entityLink maps linked records to screens', () => {
    assert.deepStrictEqual(workflow_1.entityLink('policy', '12'), ['/policies', '12']);
    assert.deepStrictEqual(workflow_1.entityLink('customer', 4), ['/customers', '4']);
    assert.strictEqual(workflow_1.entityLink('claim', '3'), null);
    assert.strictEqual(workflow_1.entityLink(null, '3'), null);
    assert.strictEqual(workflow_1.entityLink('policy', ''), null);
});
function guardWith(role, needs) {
    const s = new session_service_1.SessionService();
    if (role) {
        s.start('t', { id: 1, username: 'u', fullName: 'U', role });
    }
    const router = { createUrlTree: (c) => c.join('/') };
    const route = { data: needs ? { needs } : {} };
    return new permission_guard_1.PermissionGuard(s, router).canActivate(route);
}
it('PermissionGuard sends anonymous users to login and others to the dashboard', () => {
    assert.strictEqual(guardWith(null, 'job.run'), '/login');
    assert.strictEqual(guardWith('admin', 'job.run'), true);
    assert.strictEqual(guardWith('agent', 'job.run'), '/dashboard');
    assert.strictEqual(guardWith('viewer'), true);
});
it('parseCsv handles quotes, CRLF and blank lines', () => {
    assert.deepStrictEqual(csv_1.parseCsv('a,b\r\n1,"x,y"\r\n\r\n2,"say ""hi"""\n'), [['a', 'b'], ['1', 'x,y'], ['2', 'say "hi"']]);
    assert.deepStrictEqual(csv_1.parseCsv('a,b'), [['a', 'b']]);
    assert.deepStrictEqual(csv_1.parseCsv(''), []);
    assert.deepStrictEqual(csv_1.parseCsv(csv_1.toCsv(['h'], [['line\nbreak'], ['q"q']])), [['h'], ['line\nbreak'], ['q"q']]);
});
it('summarizePolicyCsv totals per status and skips unreadable rows', () => {
    const text = 'policy_no,status,coverage,premium\nP1,bound,1000.00,3.50\nP2,bound,500.00,1.75\nP3,cancelled,200.00,0.70\nP4,bound,abc,1.00\n';
    const r = report_summary_1.summarizePolicyCsv(text);
    assert.strictEqual(r.rows.length, 4);
    assert.strictEqual(r.skipped, 1);
    assert.deepStrictEqual(r.totals, [
        { status: 'bound', policies: 2, coverageCents: 150000, premiumCents: 525 },
        { status: 'cancelled', policies: 1, coverageCents: 20000, premiumCents: 70 }
    ]);
    assert.deepStrictEqual(report_summary_1.summarizePolicyCsv('').totals, []);
    assert.strictEqual(report_summary_1.summarizePolicyCsv('a,b\n1,2\n').skipped, 1);
});
it('claim helpers: filter, remaining and payment checks', () => {
    const open = { status: 'open', reserveCents: 10000, paidCents: 4000 };
    assert.strictEqual(workflow_1.claimRemaining(open), 6000);
    assert.strictEqual(workflow_1.claimRemaining({ reserveCents: 100, paidCents: 500 }), 0);
    assert.strictEqual(workflow_1.checkClaimPayment(open, 6000), null);
    assert.strictEqual(workflow_1.checkClaimPayment(open, 6001), 'Payment exceeds the remaining reserve of 60.00');
    assert.strictEqual(workflow_1.checkClaimPayment(open, null), 'Enter a positive amount');
    assert.strictEqual(workflow_1.checkClaimPayment(Object.assign(Object.assign({}, open), { status: 'closed' }), 100), 'Claim is closed');
    const rows = [{ status: 'open' }, { status: 'closed' }, { status: 'open' }];
    assert.strictEqual(workflow_1.filterClaims(rows, 'all').length, 3);
    assert.strictEqual(workflow_1.filterClaims(rows, 'open').length, 2);
    assert.strictEqual(workflow_1.filterClaims(rows, 'closed').length, 1);
});
it('filterAudit narrows by outcome and action text', () => {
    const rows = [
        { action: 'login', outcome: 'ok' }, { action: 'job.expire', outcome: 'failed' },
        { action: 'policy.write', outcome: 'denied' }, { action: 'Job.invoice', outcome: 'ok' }
    ];
    assert.strictEqual(workflow_1.filterAudit(rows, { outcome: '', action: '' }).length, 4);
    assert.strictEqual(workflow_1.filterAudit(rows, { outcome: 'ok', action: '' }).length, 2);
    assert.strictEqual(workflow_1.filterAudit(rows, { outcome: '', action: ' JOB ' }).length, 2);
    assert.strictEqual(workflow_1.filterAudit(rows, { outcome: 'denied', action: 'job' }).length, 0);
});
const failed = results.filter(r => !r.ok);
results.forEach(r => console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
