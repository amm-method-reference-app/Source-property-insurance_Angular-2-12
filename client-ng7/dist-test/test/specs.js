"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
Object.defineProperty(exports, "__esModule", { value: true });
// Node-run specs (no browser). Covers pure logic, SessionService and ApiService with a fake HttpClient.
require("core-js/es6/reflect");
require("core-js/es7/reflect");
require("zone.js/dist/zone-node");
var assert = require("assert");
var forms_1 = require("@angular/forms");
var rxjs_1 = require("rxjs");
var money_1 = require("../src/app/core/money");
var csv_1 = require("../src/app/core/csv");
var validators_1 = require("../src/app/core/validators");
var session_service_1 = require("../src/app/core/session.service");
var api_service_1 = require("../src/app/core/api.service");
var dates_1 = require("../src/app/core/dates");
var table_1 = require("../src/app/core/table");
var view_state_1 = require("../src/app/core/view-state");
var menu_1 = require("../src/app/core/menu");
var policy_rules_1 = require("../src/app/core/policy-rules");
var invoice_math_1 = require("../src/app/core/invoice-math");
var task_rules_1 = require("../src/app/core/task-rules");
var doc_rules_1 = require("../src/app/core/doc-rules");
var password_rules_1 = require("../src/app/core/password-rules");
var job_info_1 = require("../src/app/core/job-info");
var dashboard_1 = require("../src/app/core/dashboard");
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
// Fake HttpClient: records calls and returns Observable.of(body) or throwError(httpErrorLike).
function fakeHttp(respond) {
    var calls = [];
    var build = function (method) { return function (url, a, b) {
        var isPost = method === 'post';
        var body = isPost ? a : undefined;
        var options = isPost ? b : a;
        calls.push({ method: method, url: url, body: body, auth: options.headers.get('Authorization') });
        var r = respond(method, url, body);
        return r.error ? rxjs_1.throwError(r.error) : rxjs_1.of(r.body);
    }; };
    return { calls: calls, get: build('get'), post: build('post') };
}
var httpErr = function (status, error) { return ({ status: status, error: { error: error } }); };
it('ApiService sends bearer token and parses JSON', function () {
    var s = new session_service_1.SessionService();
    s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    var http = fakeHttp(function () { return ({ body: [{ id: 1, fullName: 'X', email: 'x@y.z' }] }); });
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
    var http = fakeHttp(function () { return ({ error: httpErr(401, 'session missing or expired') }); });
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
    var http = fakeHttp(function () { return ({ error: { status: 0, error: null } }); });
    var api = new api_service_1.ApiService(http, s);
    var err = null;
    api.policies().subscribe(function () { return undefined; }, function (e) { err = e; });
    assert.strictEqual(err.message, 'Cannot reach the server');
});
it('ApiService posts JSON bodies for bind and payment', function () {
    var s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    var http = fakeHttp(function () { return ({ body: { ok: true } }); });
    var api = new api_service_1.ApiService(http, s);
    api.bind(5, '1000.00', '2026-01-01').subscribe(function () { return undefined; });
    api.payClaim(9, '12.50').subscribe(function () { return undefined; });
    assert.deepStrictEqual(http.calls[0].body, { propertyId: 5, coverageLimit: '1000.00', effectiveDate: '2026-01-01' });
    assert.ok(/\/claims\/9\/payments$/.test(http.calls[1].url));
    assert.deepStrictEqual(http.calls[1].body, { amount: '12.50' });
});
var inv = function (id, amount, paid, due, status) {
    if (status === void 0) { status = 'open'; }
    return ({ id: id, policyNo: 'P' + id, amountCents: amount, paidCents: paid, dueDate: due, status: status });
};
var task = function (id, status, due, assignee) {
    if (assignee === void 0) { assignee = 'a'; }
    return ({ id: id, title: 't' + id, entity: null, entityId: null, assignee: assignee, dueDate: due, status: status });
};
var adminUser = { id: 1, username: 'a', fullName: 'A', role: 'admin' };
it('date helpers are UTC-stable', function () {
    assert.strictEqual(dates_1.todayIso(new Date('2026-03-04T23:59:59Z')), '2026-03-04');
    assert.ok(dates_1.isIsoDate('2024-02-29'));
    assert.ok(!dates_1.isIsoDate('2025-02-29'));
    assert.ok(!dates_1.isIsoDate('2025-2-9'));
    assert.strictEqual(dates_1.addDays('2026-02-27', 3), '2026-03-02');
    assert.strictEqual(dates_1.daysBetween('2026-01-01', '2026-03-01'), 59);
    assert.strictEqual(dates_1.formatTimestamp('2026-01-02T03:04:05Z'), '2026-01-02 03:04');
    assert.strictEqual(dates_1.formatTimestamp(null), '');
});
it('table helpers sort, filter and paginate', function () {
    var rows = [{ n: 'b', v: 2 }, { n: 'a', v: null }, { n: 'c', v: 1 }];
    assert.deepStrictEqual(table_1.sortRows(rows, 'v').map(function (r) { return r.n; }), ['c', 'b', 'a']);
    assert.deepStrictEqual(table_1.sortRows(rows, 'v', 'desc').map(function (r) { return r.n; }), ['b', 'c', 'a']);
    assert.deepStrictEqual(table_1.textFilter(rows, ' B ', ['n']).map(function (r) { return r.n; }), ['b']);
    assert.strictEqual(table_1.textFilter(rows, '', ['n']).length, 3);
    var pg = table_1.paginate([1, 2, 3, 4, 5], 9, 2);
    assert.deepStrictEqual([pg.page, pg.pages, pg.items.length], [3, 3, 1]);
    assert.strictEqual(table_1.paginate([], 1, 5).pages, 1);
});
it('TableView memoises and resets paging on change', function () {
    var t = new table_1.TableView(['n'], 2);
    t.setRows([{ n: 1 }, { n: 2 }, { n: 3 }]);
    var first = t.view();
    assert.strictEqual(t.view(), first);
    t.page = 2;
    assert.strictEqual(t.view().items.length, 1);
    t.sortBy('n');
    t.sortBy('n');
    assert.strictEqual(t.dir, 'desc');
    assert.strictEqual(t.page, 1);
    assert.strictEqual(t.view().items[0].n, 3);
    assert.strictEqual(t.indicator('n'), ' (desc)');
    t.setFilter('big', function (r) { return r.n > 1; });
    assert.strictEqual(t.view().total, 2);
});
it('ViewState blocks duplicate submits and records errors', function () {
    var vs = new view_state_1.ViewState();
    var pending = new rxjs_1.Observable(function () { return undefined; });
    assert.ok(vs.submit(pending, 'x'));
    assert.ok(vs.busy);
    assert.strictEqual(vs.submit(rxjs_1.of(1), 'y'), false);
    var vs2 = new view_state_1.ViewState();
    var done = 0;
    vs2.submit(rxjs_1.of(5), function (r) { return 'got ' + r; }, function () { done++; });
    assert.strictEqual(vs2.ok, 'got 5');
    assert.ok(!vs2.busy && done === 1);
    vs2.submit(rxjs_1.throwError(new Error('boom')), 'no');
    assert.strictEqual(vs2.error, 'boom');
    assert.strictEqual(view_state_1.messageOf(null), 'Unexpected error');
    var data = 0;
    var vs3 = new view_state_1.ViewState();
    vs3.load(rxjs_1.of(7), function (d) { data = d; });
    assert.ok(!vs3.loading && data === 7);
    vs3.load(rxjs_1.throwError({ message: 'bad' }), function () { return undefined; });
    assert.strictEqual(vs3.error, 'bad');
});
it('menu shows admin links only to admins', function () {
    var paths = function (r) { return menu_1.visibleMenu(r).map(function (m) { return m.path; }); };
    assert.ok(paths('admin').indexOf('/users') >= 0);
    assert.ok(paths('agent').indexOf('/users') < 0 && paths('agent').indexOf('/audit') < 0);
    assert.ok(paths('viewer').indexOf('/dashboard') >= 0);
    assert.deepStrictEqual(menu_1.visibleMenu(null), []);
});
it('allowedActions follows status and role', function () {
    assert.deepStrictEqual(policy_rules_1.allowedActions('bound', 'agent'), ['endorse', 'renew', 'cancel', 'invoice']);
    assert.deepStrictEqual(policy_rules_1.allowedActions('bound', 'underwriter'), ['endorse', 'renew', 'cancel']);
    assert.deepStrictEqual(policy_rules_1.allowedActions('bound', 'viewer'), []);
    assert.deepStrictEqual(policy_rules_1.allowedActions('referred', 'underwriter'), ['approve', 'decline']);
    assert.deepStrictEqual(policy_rules_1.allowedActions('referred', 'agent'), []);
    assert.deepStrictEqual(policy_rules_1.allowedActions('cancelled', 'underwriter'), ['reinstate']);
    assert.deepStrictEqual(policy_rules_1.allowedActions('bound', null), []);
});
it('invoice math summarises and validates payments', function () {
    var rows = [inv(1, 10000, 2500, '2026-01-01'), inv(2, 5000, 5000, '2026-01-01', 'paid'), inv(3, 7000, 0, '2099-01-01')];
    assert.strictEqual(invoice_math_1.balanceCents(rows[0]), 7500);
    assert.ok(invoice_math_1.isOverdue(rows[0], '2026-06-01') && !invoice_math_1.isOverdue(rows[1], '2026-06-01') && !invoice_math_1.isOverdue(rows[2], '2026-06-01'));
    assert.deepStrictEqual(invoice_math_1.summarize(rows, '2026-06-01'), { openCount: 2, outstandingCents: 14500, overdueCents: 7500, paidCents: 7500 });
    assert.ok(invoice_math_1.validatePayment(rows[0], '75.00').ok);
    assert.ok(!invoice_math_1.validatePayment(rows[0], '75.01').ok);
    assert.ok(!invoice_math_1.validatePayment(rows[0], '0').ok);
    assert.ok(!invoice_math_1.validatePayment(rows[0], 'abc').ok);
    assert.strictEqual(invoice_math_1.validatePayment(rows[1], '1.00').error, 'Invoice is paid');
});
it('task rules order, link and permit completion', function () {
    var rows = [task(1, 'done', '2026-01-01'), task(2, 'open', null), task(3, 'open', '2026-05-01'), task(4, 'open', '2026-02-01')];
    assert.deepStrictEqual(task_rules_1.orderTasks(rows).map(function (t) { return t.id; }), [4, 3, 2, 1]);
    assert.ok(task_rules_1.isTaskOverdue(rows[3], '2026-03-01') && !task_rules_1.isTaskOverdue(rows[0], '2026-03-01') && !task_rules_1.isTaskOverdue(rows[1], '2026-03-01'));
    var mine = task(5, 'open', null, 'a');
    var theirs = task(6, 'open', null, 'z');
    var agent = { id: 2, username: 'a', fullName: 'A', role: 'agent' };
    assert.ok(task_rules_1.canCompleteTask(mine, agent) && !task_rules_1.canCompleteTask(theirs, agent) && task_rules_1.canCompleteTask(theirs, adminUser));
    assert.ok(!task_rules_1.canCompleteTask(rows[0], adminUser) && !task_rules_1.canCompleteTask(mine, null));
    assert.deepStrictEqual(task_rules_1.taskLink(__assign({}, mine, { entity: 'policy', entityId: '12' })), ['/policies', '12']);
    assert.strictEqual(task_rules_1.taskLink(mine), null);
});
it('document rules validate and preview text', function () {
    assert.ok(doc_rules_1.validateDocument('', 'x'));
    assert.ok(doc_rules_1.validateDocument('t', ''));
    assert.ok(doc_rules_1.validateDocument('t', 'x'.repeat(doc_rules_1.MAX_DOC_CHARS + 1)));
    assert.ok(doc_rules_1.validateDocument('x'.repeat(201), 'c'));
    assert.strictEqual(doc_rules_1.validateDocument('t', '<b>ok</b>'), '');
    assert.strictEqual(doc_rules_1.preview('a  b\n c', 80), 'a b c');
    assert.strictEqual(doc_rules_1.preview('x'.repeat(100), 10), 'xxxxxxx...');
    assert.ok(doc_rules_1.isDocEntity('claim') && !doc_rules_1.isDocEntity('user'));
});
it('password rules flag weak choices', function () {
    assert.deepStrictEqual(password_rules_1.checkPassword('Abcdef12', 'bob'), []);
    assert.ok(password_rules_1.checkPassword('short1').length > 0);
    assert.ok(password_rules_1.checkPassword('onlyletters').some(function (p) { return /digits/.test(p); }));
    assert.ok(password_rules_1.checkPassword('bob12345', 'BOB').some(function (p) { return /username/.test(p); }));
});
it('job info and dashboard cards', function () {
    assert.ok(/expiry/.test(job_info_1.describeJob('expire')));
    assert.strictEqual(job_info_1.describeJob('nope'), 'No description available.');
    var runs = [
        { id: 3, job: 'expire', startedAt: 'b', affected: 2, outcome: 'ok', detail: null },
        { id: 1, job: 'expire', startedAt: 'a', affected: 9, outcome: 'ok', detail: null }
    ];
    assert.strictEqual(job_info_1.lastRuns(runs).expire.id, 3);
    var cards = dashboard_1.dashboardCards({ customers: 3, boundPolicies: 2, referredPolicies: 1, openClaims: 4, outstandingCents: 123456, openTasks: 5 });
    assert.strictEqual(cards.length, 6);
    assert.strictEqual(cards[4].value, money_1.formatCents(123456));
});
it('ApiService new endpoints use the right verbs, URLs and bodies', function () {
    var s = new session_service_1.SessionService();
    s.start('t', adminUser);
    var http = fakeHttp(function () { return ({ body: {} }); });
    var api = new api_service_1.ApiService(http, s);
    var go = function (o) { return o.subscribe(function () { return undefined; }); };
    go(api.dashboard());
    go(api.customer(3));
    go(api.policy(4));
    go(api.endorse(4, '300000.00'));
    go(api.renew(4));
    go(api.reinstate(4));
    go(api.invoices());
    go(api.invoices('open'));
    go(api.createInvoice(4));
    go(api.payInvoice(8, '1.50'));
    go(api.tasks(true));
    go(api.tasks(false));
    go(api.createTask({ title: 'x' }));
    go(api.completeTask(2));
    go(api.documents('policy', 4));
    go(api.document(6));
    go(api.addDocument('claim', 1, 't', 'c'));
    go(api.jobs());
    go(api.runJob('expire'));
    go(api.users());
    go(api.setUserActive(3, false));
    go(api.resetPassword(3, 'Newpass12'));
    go(api.changePassword('o', 'n'));
    var seen = http.calls.map(function (c) { return c.method + ' ' + c.url.replace(/^.*\/api/, ''); });
    assert.deepStrictEqual(seen, [
        'get /dashboard', 'get /customers/3', 'get /policies/4',
        'post /policies/4/endorse', 'post /policies/4/renew', 'post /policies/4/reinstate',
        'get /invoices', 'get /invoices?status=open', 'post /invoices', 'post /invoices/8/payments',
        'get /tasks?mine=1', 'get /tasks', 'post /tasks', 'post /tasks/2/complete',
        'get /documents?entity=policy&entityId=4', 'get /documents/6', 'post /documents',
        'get /jobs', 'post /jobs/expire/run', 'get /users', 'post /users/3/active',
        'post /users/3/reset-password', 'post /password'
    ]);
    var body = function (i) { return http.calls[i].body; };
    assert.deepStrictEqual(body(3), { coverageLimit: '300000.00' });
    assert.deepStrictEqual(body(8), { policyId: 4 });
    assert.deepStrictEqual(body(9), { amount: '1.50' });
    assert.deepStrictEqual(body(16), { entity: 'claim', entityId: 1, title: 't', content: 'c' });
    assert.deepStrictEqual(body(20), { active: false });
    assert.deepStrictEqual(body(21), { newPassword: 'Newpass12' });
    assert.deepStrictEqual(body(22), { oldPassword: 'o', newPassword: 'n' });
    assert.ok(http.calls.every(function (c) { return c.auth === 'Bearer t'; }));
});
var failed = results.filter(function (r) { return !r.ok; });
results.forEach(function (r) { return console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')); });
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
