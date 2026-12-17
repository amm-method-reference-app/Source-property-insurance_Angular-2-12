"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Node-run specs (no browser). Covers pure logic, SessionService and ApiService with a fake Http.
require("core-js/es6/reflect");
require("core-js/es7/reflect");
require("zone.js/dist/zone-node");
var assert = require("assert");
var forms_1 = require("@angular/forms");
var Observable_1 = require("rxjs/Observable");
require("rxjs/add/observable/of");
require("rxjs/add/observable/throw");
var money_1 = require("../src/app/core/money");
var csv_1 = require("../src/app/core/csv");
var validators_1 = require("../src/app/core/validators");
var session_service_1 = require("../src/app/core/session.service");
var api_service_1 = require("../src/app/core/api.service");
var H = require("../src/app/core/helpers");
var busy_1 = require("../src/app/shared/busy");
var confirm_service_1 = require("../src/app/shared/confirm.service");
var status_pipe_1 = require("../src/app/shared/status.pipe");
var auth_guard_1 = require("../src/app/core/auth.guard");
var idle_service_1 = require("../src/app/core/idle.service");
var validators_2 = require("../src/app/core/validators");
var results = [];
function it(name, fn) {
    try {
        fn();
        results.push({ name: name, ok: true });
    }
    catch (e) {
        results.push({ name: name, ok: false, err: String(e && e.message) });
    }
}
it('parseMoneyToCents accepts valid and rejects invalid', function () {
    assert.strictEqual(money_1.parseMoneyToCents('10.05'), 1005);
    assert.strictEqual(money_1.parseMoneyToCents('0.1'), 10);
    assert.strictEqual(money_1.parseMoneyToCents('12'), 1200);
    assert.strictEqual(money_1.parseMoneyToCents('1.234'), null);
    assert.strictEqual(money_1.parseMoneyToCents('-5'), null);
    assert.strictEqual(money_1.parseMoneyToCents(''), null);
});
it('formatCents groups thousands and pads', function () {
    assert.strictEqual(money_1.formatCents(123456789), '1,234,567.89');
    assert.strictEqual(money_1.formatCents(5), '0.05');
    assert.strictEqual(money_1.formatCents(-250), '-2.50');
});
it('csvEscape quotes commas, quotes and newlines', function () {
    assert.strictEqual(csv_1.csvEscape('a,b'), '"a,b"');
    assert.strictEqual(csv_1.csvEscape('say "hi"'), '"say ""hi"""');
    assert.strictEqual(csv_1.csvEscape('x\ny'), '"x\ny"');
    assert.strictEqual(csv_1.csvEscape(null), '');
    assert.strictEqual(csv_1.toCsv(['a', 'b'], [['1', 'x,y']]), 'a,b\n1,"x,y"\n');
});
it('moneyValidator', function () {
    assert.strictEqual(validators_1.moneyValidator(new forms_1.FormControl('100.00')), null);
    assert.deepStrictEqual(validators_1.moneyValidator(new forms_1.FormControl('0')), { money: true });
    assert.deepStrictEqual(validators_1.moneyValidator(new forms_1.FormControl('abc')), { money: true });
});
it('yearValidator and dateValidator', function () {
    assert.strictEqual(validators_1.yearValidator(new forms_1.FormControl('1999')), null);
    assert.deepStrictEqual(validators_1.yearValidator(new forms_1.FormControl('1700')), { year: true });
    assert.deepStrictEqual(validators_1.yearValidator(new forms_1.FormControl('2999')), { year: true });
    assert.strictEqual(validators_1.dateValidator(new forms_1.FormControl('2026-02-28')), null);
    assert.deepStrictEqual(validators_1.dateValidator(new forms_1.FormControl('2026-02-30')), { date: true });
    assert.deepStrictEqual(validators_1.dateValidator(new forms_1.FormControl('28/02/2026')), { date: true });
});
it('SessionService tracks user, roles and clears', function () {
    var s = new session_service_1.SessionService();
    var last = 'unset';
    s.changes$.subscribe(function (u) { last = u; });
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
// A fake Http that records calls and returns a canned response or error.
function fakeHttp(respond) {
    var calls = [];
    var build = function (method) { return function (url, a, b) {
        var body = method === 'post' ? a : undefined;
        var options = method === 'post' ? b : a;
        calls.push({ method: method, url: url, body: body, auth: options.headers.get('Authorization') });
        var r = respond(method, url, body);
        return r.error ? Observable_1.Observable.throw(r.error) : Observable_1.Observable.of(r);
    }; };
    return { calls: calls, get: build('get'), post: build('post') };
}
var okResponse = function (data) { return ({ json: function () { return data; }, text: function () { return String(data); }, status: 200 }); };
var errResponse = function (status, error) { return ({ error: { status: status, json: function () { return ({ error: error }); } } }); };
it('ApiService sends bearer token and parses JSON', function () {
    var s = new session_service_1.SessionService();
    s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    var http = fakeHttp(function () { return okResponse([{ id: 1, fullName: 'X', email: 'x@y.z' }]); });
    var api = new api_service_1.ApiService(http, s);
    var rows = [];
    api.customers('a b').subscribe(function (r) { rows = r; });
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(http.calls[0].auth, 'Bearer abc');
    assert.ok(/q=a%20b$/.test(http.calls[0].url));
});
it('ApiService maps 401 to ApiError and clears the session', function () {
    var s = new session_service_1.SessionService();
    s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    var http = fakeHttp(function () { return errResponse(401, 'session missing or expired'); });
    var api = new api_service_1.ApiService(http, s);
    var err = null;
    api.claims().subscribe(function () { return undefined; }, function (e) { err = e; });
    assert.ok(err instanceof api_service_1.ApiError);
    assert.strictEqual(err.status, 401);
    assert.strictEqual(err.message, 'session missing or expired');
    assert.strictEqual(s.isLoggedIn, false);
});
it('ApiService reports an unreachable server with a safe message', function () {
    var s = new session_service_1.SessionService();
    var http = fakeHttp(function () { return ({ error: { status: 0, json: function () { throw new Error('x'); } } }); });
    var api = new api_service_1.ApiService(http, s);
    var err = null;
    api.policies().subscribe(function () { return undefined; }, function (e) { err = e; });
    assert.strictEqual(err.message, 'Cannot reach the server');
});
it('ApiService posts JSON bodies for bind and payment', function () {
    var s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    var http = fakeHttp(function () { return okResponse({ ok: true }); });
    var api = new api_service_1.ApiService(http, s);
    api.bind(5, '1000.00', '2026-01-01').subscribe(function () { return undefined; });
    api.payClaim(9, '12.50').subscribe(function () { return undefined; });
    assert.deepStrictEqual(JSON.parse(http.calls[0].body), { propertyId: 5, coverageLimit: '1000.00', effectiveDate: '2026-01-01' });
    assert.ok(/\/claims\/9\/payments$/.test(http.calls[1].url));
    assert.deepStrictEqual(JSON.parse(http.calls[1].body), { amount: '12.50' });
});
var inv = function (id, amount, paid, due, status) {
    if (status === void 0) { status = 'open'; }
    return ({ id: id, policyNo: 'P' + id, amountCents: amount, paidCents: paid, dueDate: due, status: status });
};
it('invoice helpers compute balance, overdue and outstanding', function () {
    assert.strictEqual(H.invoiceBalance(inv(1, 1000, 250, '2026-01-01')), 750);
    assert.strictEqual(H.isOverdue(inv(1, 1000, 0, '2026-01-01'), '2026-01-02'), true);
    assert.strictEqual(H.isOverdue(inv(1, 1000, 0, '2026-01-02'), '2026-01-02'), false);
    assert.strictEqual(H.isOverdue(inv(1, 1000, 1000, '2026-01-01', 'paid'), '2026-02-01'), false);
    assert.strictEqual(H.totalOutstanding([inv(1, 1000, 250, 'x'), inv(2, 500, 500, 'x', 'paid'), inv(3, 300, 0, 'x')]), 1050);
});
it('date helpers use calendar days', function () {
    var from = new Date(2026, 0, 10, 15, 0, 0);
    assert.strictEqual(H.todayIso(from), '2026-01-10');
    assert.strictEqual(H.daysUntil('2026-01-15', from), 5);
    assert.strictEqual(H.daysUntil('2026-01-05', from), -5);
    assert.strictEqual(H.renewalOpen('2026-03-01', from), true);
    assert.strictEqual(H.renewalOpen('2026-06-01', from), false);
    assert.strictEqual(validators_2.isValidDate('2026-02-29'), false);
    assert.strictEqual(validators_2.isValidDate('2028-02-29'), true);
});
it('text helpers: statusClass, pluralize, safeText, jobLabel', function () {
    assert.strictEqual(H.pluralize(1, 'task'), '1 task');
    assert.strictEqual(H.pluralize(2, 'task'), '2 tasks');
    assert.strictEqual(H.pluralize(2, 'policy', 'policies'), '2 policies');
    assert.strictEqual(H.safeText(null), '');
    assert.strictEqual(H.safeText('a\u0000b\u0007c\nd'), 'abc\nd');
    assert.strictEqual(H.safeText('abcdef', 3), 'abc');
    assert.strictEqual(H.jobLabel('expire'), 'Expire lapsed policies');
    assert.strictEqual(H.jobLabel('custom'), 'custom');
    assert.strictEqual(H.statusClass('bound') === H.statusClass('bound'), true);
    assert.notStrictEqual(H.statusClass('bound'), H.statusClass('cancelled'));
});
it('sortTasks puts open tasks first, then by due date', function () {
    var t = function (id, due, status) { return ({ id: id, title: 't' + id, entity: null, entityId: null, assignee: 'a', dueDate: due, status: status }); };
    var out = H.sortTasks([t(1, null, 'open'), t(2, '2026-05-01', 'done'), t(3, '2026-04-01', 'open'), t(4, '2026-03-01', 'open')]);
    assert.deepStrictEqual(out.map(function (x) { return x.id; }), [4, 3, 1, 2]);
});
it('visibleMenu filters by role', function () {
    var admin = H.visibleMenu(H.MENU, 'admin').map(function (m) { return m.label; });
    var viewer = H.visibleMenu(H.MENU, 'viewer').map(function (m) { return m.label; });
    assert.ok(admin.indexOf('Jobs') >= 0 && admin.indexOf('Audit') >= 0 && admin.indexOf('Users') >= 0);
    assert.ok(viewer.indexOf('Jobs') < 0 && viewer.indexOf('Billing') < 0 && viewer.indexOf('Dashboard') >= 0);
    assert.strictEqual(H.visibleMenu(H.MENU, null).filter(function (m) { return m.roles; }).length, 0);
    assert.ok(H.visibleMenu(H.MENU, 'adjuster').some(function (m) { return m.label === 'Billing'; }));
});
it('passwordProblem checks length, match and character mix', function () {
    assert.ok(H.passwordProblem('short1', 'short1'));
    assert.ok(H.passwordProblem('longenough1', 'different1'));
    assert.ok(H.passwordProblem('onlyletters', 'onlyletters'));
    assert.ok(H.passwordProblem('12345678', '12345678'));
    assert.strictEqual(H.passwordProblem('goodpass1', 'goodpass1'), null);
});
it('paginate and pageCount handle edges', function () {
    var rows = [1, 2, 3, 4, 5];
    assert.deepStrictEqual(H.paginate(rows, 0, 2), [1, 2]);
    assert.deepStrictEqual(H.paginate(rows, 2, 2), [5]);
    assert.deepStrictEqual(H.paginate(rows, 9, 2), []);
    assert.deepStrictEqual(H.paginate(rows, -1, 2), [1, 2]);
    assert.strictEqual(H.pageCount(0, 20), 1);
    assert.strictEqual(H.pageCount(41, 20), 3);
});
it('sortBy is stable and handles numbers, text and direction', function () {
    var rows = [{ n: 'b', v: 2 }, { n: 'A', v: 2 }, { n: 'c', v: 10 }];
    assert.deepStrictEqual(H.sortBy(rows, 'v').map(function (r) { return r.n; }), ['b', 'A', 'c']);
    assert.deepStrictEqual(H.sortBy(rows, 'v', 'desc').map(function (r) { return r.n; }), ['c', 'b', 'A']);
    assert.deepStrictEqual(H.sortBy(rows, 'n').map(function (r) { return r.n; }), ['A', 'b', 'c']);
    assert.deepStrictEqual(rows.map(function (r) { return r.n; }), ['b', 'A', 'c']);
    assert.strictEqual(H.nextDir('v', 'v', 'asc'), 'desc');
    assert.strictEqual(H.nextDir('v', 'n', 'desc'), 'asc');
});
it('matchesText, tally and lossRatio', function () {
    assert.strictEqual(H.matchesText(['Ann Lee', 'ann@x.com'], ' LEE '), true);
    assert.strictEqual(H.matchesText(['Ann'], 'zed'), false);
    assert.strictEqual(H.matchesText(['Ann'], ''), true);
    var t = H.tally([{ s: 'b', c: 5 }, { s: 'a', c: 1 }, { s: 'b', c: 2 }], function (r) { return r.s; }, function (r) { return r.c; });
    assert.deepStrictEqual(t, [{ label: 'a', count: 1, cents: 1 }, { label: 'b', count: 2, cents: 7 }]);
    assert.strictEqual(H.lossRatio(250, 1000), 25);
    assert.strictEqual(H.lossRatio(1, 3), 33.3);
    assert.strictEqual(H.lossRatio(5, 0), 0);
});
it('auditCsvRows shapes rows for export', function () {
    var out = H.auditCsvRows([{ at: 't', username: 'u', action: 'a', entity: 'policy', entity_id: '7', outcome: 'ok' }]);
    assert.deepStrictEqual(out, [['t', 'u', 'a', 'policy 7', 'ok']]);
});
it('idleState moves from active to warn to expired', function () {
    assert.strictEqual(H.idleState(0, 1000, idle_service_1.IDLE_LIMIT_MS, idle_service_1.IDLE_WARN_MS), 'active');
    assert.strictEqual(H.idleState(0, idle_service_1.IDLE_LIMIT_MS - idle_service_1.IDLE_WARN_MS, idle_service_1.IDLE_LIMIT_MS, idle_service_1.IDLE_WARN_MS), 'warn');
    assert.strictEqual(H.idleState(0, idle_service_1.IDLE_LIMIT_MS, idle_service_1.IDLE_LIMIT_MS, idle_service_1.IDLE_WARN_MS), 'expired');
});
it('pipes format money, status and dates', function () {
    assert.strictEqual(new status_pipe_1.MoneyPipe().transform(123456), '1,234.56');
    assert.strictEqual(new status_pipe_1.MoneyPipe().transform(null), '');
    assert.ok(/^status /.test(new status_pipe_1.StatusClassPipe().transform('bound')));
    assert.strictEqual(typeof new status_pipe_1.DateTimePipe().transform('2026-01-02T03:04:05.000Z'), 'string');
});
it('BusyTracker blocks duplicate submits and reports errors', function () {
    var b = new busy_1.BusyTracker();
    var calls = 0;
    var deliver = function () { return undefined; };
    var pending = function () { calls++; return new Observable_1.Observable(function (o) { deliver = function (v) { o.next(v); o.complete(); }; }); };
    var got = 0;
    assert.strictEqual(b.run(pending, function (v) { got = v; }, function (v) { return 'saved ' + v; }), true);
    assert.strictEqual(b.busy, true);
    assert.strictEqual(b.run(pending, function () { return undefined; }), false);
    assert.strictEqual(calls, 1);
    deliver(7);
    assert.strictEqual(b.busy, false);
    assert.strictEqual(got, 7);
    assert.strictEqual(b.message, 'saved 7');
    assert.strictEqual(b.kind, 'ok');
    b.run(function () { return Observable_1.Observable.throw(new Error('boom')); }, function () { return undefined; });
    assert.strictEqual(b.busy, false);
    assert.strictEqual(b.kind, 'error');
    assert.strictEqual(b.message, 'boom');
});
it('ConfirmService only runs the action on accept', function () {
    var c = new confirm_service_1.ConfirmService();
    var n = 0;
    c.ask('Sure?', function () { n++; });
    assert.strictEqual(c.current && c.current.message, 'Sure?');
    c.cancel();
    assert.strictEqual(n, 0);
    assert.strictEqual(c.current, null);
    c.ask('Sure?', function () { n++; }, 'Yes');
    assert.strictEqual(c.current && c.current.confirmLabel, 'Yes');
    c.accept();
    assert.strictEqual(n, 1);
    assert.strictEqual(c.current, null);
    c.accept();
    assert.strictEqual(n, 1);
});
function guardFor(role, roles) {
    var s = new session_service_1.SessionService();
    if (role) {
        s.start('t', { id: 1, username: 'u', fullName: 'U', role: role });
    }
    var nav = [];
    var g = new auth_guard_1.AuthGuard(s, { navigate: function (x) { return nav.push(x); } });
    return { allowed: g.canActivate({ data: roles ? { roles: roles } : {} }), nav: nav };
}
it('AuthGuard redirects anonymous users and wrong roles', function () {
    assert.deepStrictEqual(guardFor(null), { allowed: false, nav: [['/login']] });
    assert.deepStrictEqual(guardFor('viewer', ['admin']), { allowed: false, nav: [['/home']] });
    assert.strictEqual(guardFor('admin', ['admin']).allowed, true);
    assert.strictEqual(guardFor('viewer').allowed, true);
});
it('IdleService signs out after the limit and warns before it', function () {
    var s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'u', fullName: 'U', role: 'agent' });
    var nav = [];
    var http = fakeHttp(function () { return okResponse({ ok: true }); });
    var idle = new idle_service_1.IdleService(s, new api_service_1.ApiService(http, s), { navigate: function (x) { return nav.push(x); } }, {});
    var t0 = Date.now();
    idle.check(t0 + 1000);
    assert.strictEqual(idle.warning, false);
    idle.check(t0 + idle_service_1.IDLE_LIMIT_MS - idle_service_1.IDLE_WARN_MS + 1000);
    assert.strictEqual(idle.warning, true);
    assert.strictEqual(s.isLoggedIn, true);
    idle.check(t0 + idle_service_1.IDLE_LIMIT_MS + 1000);
    assert.strictEqual(s.isLoggedIn, false);
    assert.strictEqual(idle.warning, false);
    assert.deepStrictEqual(nav, [['/login']]);
    assert.ok(/\/logout$/.test(http.calls[0].url));
});
function apiWith(role) {
    if (role === void 0) { role = 'admin'; }
    var s = new session_service_1.SessionService();
    s.start('tok', { id: 1, username: 'a', fullName: 'A', role: role });
    var http = fakeHttp(function () { return okResponse({ ok: true }); });
    return { api: new api_service_1.ApiService(http, s), http: http };
}
it('ApiService GET endpoints build the expected URLs', function () {
    var _a = apiWith(), api = _a.api, http = _a.http;
    api.dashboard().subscribe(function () { return undefined; });
    api.customer(4).subscribe(function () { return undefined; });
    api.policy(9).subscribe(function () { return undefined; });
    api.invoices('open').subscribe(function () { return undefined; });
    api.invoices().subscribe(function () { return undefined; });
    api.tasks(true).subscribe(function () { return undefined; });
    api.tasks(false).subscribe(function () { return undefined; });
    api.documents('policy', 3).subscribe(function () { return undefined; });
    api.document(8).subscribe(function () { return undefined; });
    api.jobs().subscribe(function () { return undefined; });
    api.users().subscribe(function () { return undefined; });
    api.audit('a b').subscribe(function () { return undefined; });
    var urls = http.calls.map(function (c) { return c.url.replace(/^.*\/api/, ''); });
    assert.deepStrictEqual(urls, ['/dashboard', '/customers/4', '/policies/9', '/invoices?status=open', '/invoices', '/tasks?mine=1', '/tasks',
        '/documents?entity=policy&entityId=3', '/documents/8', '/jobs', '/users', '/audit?username=a%20b']);
    assert.ok(http.calls.every(function (c) { return c.method === 'get' && c.auth === 'Bearer tok'; }));
});
it('ApiService POST endpoints send the expected bodies', function () {
    var _a = apiWith(), api = _a.api, http = _a.http;
    api.endorse(2, '300000.00').subscribe(function () { return undefined; });
    api.renew(2).subscribe(function () { return undefined; });
    api.reinstate(2).subscribe(function () { return undefined; });
    api.createInvoice(5).subscribe(function () { return undefined; });
    api.payInvoice(6, '10.00').subscribe(function () { return undefined; });
    api.createTask({ title: 'T', assignee: 'a', dueDate: '2026-01-01' }).subscribe(function () { return undefined; });
    api.completeTask(7).subscribe(function () { return undefined; });
    api.addDocument('claim', 4, 'Note', 'Body').subscribe(function () { return undefined; });
    api.runJob('expire').subscribe(function () { return undefined; });
    api.setUserActive(3, false).subscribe(function () { return undefined; });
    api.resetPassword(3, 'newpass12').subscribe(function () { return undefined; });
    api.changePassword('old', 'newpass12').subscribe(function () { return undefined; });
    var seen = http.calls.map(function (c) { return [c.url.replace(/^.*\/api/, ''), JSON.parse(c.body)]; });
    assert.deepStrictEqual(seen, [
        ['/policies/2/endorse', { coverageLimit: '300000.00' }], ['/policies/2/renew', {}], ['/policies/2/reinstate', {}],
        ['/invoices', { policyId: 5 }], ['/invoices/6/payments', { amount: '10.00' }],
        ['/tasks', { title: 'T', assignee: 'a', dueDate: '2026-01-01' }], ['/tasks/7/complete', {}],
        ['/documents', { entity: 'claim', entityId: 4, title: 'Note', content: 'Body' }],
        ['/jobs/expire/run', {}], ['/users/3/active', { active: false }], ['/users/3/reset-password', { newPassword: 'newpass12' }],
        ['/password', { oldPassword: 'old', newPassword: 'newpass12' }]
    ]);
});
it('ApiService surfaces server validation errors for new endpoints', function () {
    var s = new session_service_1.SessionService();
    s.start('tok', { id: 1, username: 'a', fullName: 'A', role: 'agent' });
    var api = new api_service_1.ApiService(fakeHttp(function () { return errResponse(409, 'invoice already exists'); }), s);
    var err = null;
    api.createInvoice(1).subscribe(function () { return undefined; }, function (e) { err = e; });
    assert.strictEqual(err.status, 409);
    assert.strictEqual(err.message, 'invoice already exists');
    assert.strictEqual(s.isLoggedIn, true);
});
var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) { return console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')); });
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
