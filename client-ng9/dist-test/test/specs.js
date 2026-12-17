"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Node-run specs (no browser). Same cases as client-ng4, using Angular 9 APIs and RxJS 6 pipeable operators.
require("zone.js/dist/zone-node");
const assert = require("assert");
const forms_1 = require("@angular/forms");
const rxjs_1 = require("rxjs");
const money_1 = require("../src/app/core/money");
const csv_1 = require("../src/app/core/csv");
const validators_1 = require("../src/app/core/validators");
const session_service_1 = require("../src/app/core/session.service");
const api_service_1 = require("../src/app/core/api.service");
const action_state_1 = require("../src/app/core/action-state");
const helpers_1 = require("../src/app/core/helpers");
const results = [];
function it(name, fn) {
    try {
        fn();
        results.push({ name, ok: true });
    }
    catch (e) {
        results.push({ name, ok: false, err: String(e && e.message) });
    }
}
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
    s.changes$.subscribe(u => { last = u; });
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
// Fake HttpClient: records requests, returns canned body or error.
function fakeHttp(respond) {
    const calls = [];
    const build = (method) => (url, a, b) => {
        const opts = method === 'post' ? b : a;
        const body = method === 'post' ? a : undefined;
        calls.push({ method, url, body, auth: opts.headers.get('Authorization') });
        const r = respond(method, url);
        return r.error ? rxjs_1.throwError(r.error) : rxjs_1.of(r.body);
    };
    return { calls, get: build('get'), post: build('post') };
}
const errHttp = (status, error) => ({ error: { status, error: { error } } });
it('ApiService sends bearer token and returns the body', () => {
    const s = new session_service_1.SessionService();
    s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    const http = fakeHttp(() => ({ body: [{ id: 1, fullName: 'X', email: 'x@y.z' }] }));
    const api = new api_service_1.ApiService(http, s);
    let rows = [];
    api.customers('a b').subscribe(r => { rows = r; });
    assert.strictEqual(rows.length, 1);
    assert.strictEqual(http.calls[0].auth, 'Bearer abc');
    assert.ok(/q=a%20b$/.test(http.calls[0].url));
});
it('ApiService maps 401 to ApiError and clears the session', () => {
    const s = new session_service_1.SessionService();
    s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    const http = fakeHttp(() => errHttp(401, 'session missing or expired'));
    const api = new api_service_1.ApiService(http, s);
    let err = null;
    api.claims().subscribe(() => undefined, e => { err = e; });
    assert.ok(err instanceof api_service_1.ApiError);
    assert.strictEqual(err.status, 401);
    assert.strictEqual(err.message, 'session missing or expired');
    assert.strictEqual(s.isLoggedIn, false);
});
it('ApiService reports an unreachable server with a safe message', () => {
    const s = new session_service_1.SessionService();
    const http = fakeHttp(() => ({ error: { status: 0, error: null } }));
    const api = new api_service_1.ApiService(http, s);
    let err = null;
    api.policies().subscribe(() => undefined, e => { err = e; });
    assert.strictEqual(err.message, 'Cannot reach the server');
});
it('ApiService posts JSON bodies for bind and payment', () => {
    const s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
    const http = fakeHttp(() => ({ body: { ok: true } }));
    const api = new api_service_1.ApiService(http, s);
    api.bind(5, '1000.00', '2026-01-01').subscribe(() => undefined);
    api.payClaim(9, '12.50').subscribe(() => undefined);
    assert.deepStrictEqual(http.calls[0].body, { propertyId: 5, coverageLimit: '1000.00', effectiveDate: '2026-01-01' });
    assert.ok(/\/claims\/9\/payments$/.test(http.calls[1].url));
    assert.deepStrictEqual(http.calls[1].body, { amount: '12.50' });
});
function apiWith(role = 'admin') {
    const s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'a', fullName: 'A', role });
    const http = fakeHttp(() => ({ body: {} }));
    return { api: new api_service_1.ApiService(http, s), http, s };
}
const last = (h) => h.calls[h.calls.length - 1];
it('query() keeps only non-empty values and encodes them', () => {
    assert.strictEqual(api_service_1.query({ a: '', b: undefined }), '');
    assert.strictEqual(api_service_1.query({ a: 'x y', b: '1' }), '?a=x%20y&b=1');
});
it('ApiService policy servicing calls hit the right routes', () => {
    const { api, http } = apiWith();
    api.endorse(4, '300000.00').subscribe(() => undefined);
    assert.ok(/\/policies\/4\/endorse$/.test(last(http).url));
    assert.deepStrictEqual(last(http).body, { coverageLimit: '300000.00' });
    api.renew(4).subscribe(() => undefined);
    assert.ok(/\/policies\/4\/renew$/.test(last(http).url));
    api.reinstate(4).subscribe(() => undefined);
    assert.ok(/\/policies\/4\/reinstate$/.test(last(http).url));
    api.policy(4).subscribe(() => undefined);
    assert.strictEqual(last(http).method, 'get');
    assert.ok(/\/policies\/4$/.test(last(http).url));
    api.customer(7).subscribe(() => undefined);
    assert.ok(/\/customers\/7$/.test(last(http).url));
});
it('ApiService billing calls', () => {
    const { api, http } = apiWith();
    api.invoices().subscribe(() => undefined);
    assert.ok(/\/invoices$/.test(last(http).url));
    api.invoices('open').subscribe(() => undefined);
    assert.ok(/\/invoices\?status=open$/.test(last(http).url));
    api.createInvoice(9).subscribe(() => undefined);
    assert.deepStrictEqual(last(http).body, { policyId: 9 });
    api.payInvoice(3, '10.00').subscribe(() => undefined);
    assert.ok(/\/invoices\/3\/payments$/.test(last(http).url));
    assert.deepStrictEqual(last(http).body, { amount: '10.00' });
});
it('ApiService task and document calls', () => {
    const { api, http } = apiWith();
    api.tasks(true).subscribe(() => undefined);
    assert.ok(/\/tasks\?mine=1$/.test(last(http).url));
    api.tasks(false).subscribe(() => undefined);
    assert.ok(/\/tasks$/.test(last(http).url));
    api.createTask({ title: 'T', assignee: '', dueDate: '2026-01-01' }).subscribe(() => undefined);
    assert.strictEqual(last(http).body.title, 'T');
    api.completeTask(5).subscribe(() => undefined);
    assert.ok(/\/tasks\/5\/complete$/.test(last(http).url));
    api.documents('policy', 12).subscribe(() => undefined);
    assert.ok(/\/documents\?entity=policy&entityId=12$/.test(last(http).url));
    api.document(8).subscribe(() => undefined);
    assert.ok(/\/documents\/8$/.test(last(http).url));
    api.addDocument('claim', 2, 'Title', 'Body').subscribe(() => undefined);
    assert.deepStrictEqual(last(http).body, { entity: 'claim', entityId: 2, title: 'Title', content: 'Body' });
});
it('ApiService job, user, password and dashboard calls', () => {
    const { api, http } = apiWith();
    api.jobs().subscribe(() => undefined);
    assert.ok(/\/jobs$/.test(last(http).url));
    api.runJob('expire').subscribe(() => undefined);
    assert.ok(/\/jobs\/expire\/run$/.test(last(http).url));
    api.users().subscribe(() => undefined);
    assert.ok(/\/users$/.test(last(http).url));
    api.setUserActive(3, false).subscribe(() => undefined);
    assert.deepStrictEqual(last(http).body, { active: false });
    api.resetPassword(3, 'longenough1').subscribe(() => undefined);
    assert.ok(/\/users\/3\/reset-password$/.test(last(http).url));
    assert.deepStrictEqual(last(http).body, { newPassword: 'longenough1' });
    api.changePassword('old', 'newpassword').subscribe(() => undefined);
    assert.ok(/\/password$/.test(last(http).url));
    assert.deepStrictEqual(last(http).body, { oldPassword: 'old', newPassword: 'newpassword' });
    api.dashboard().subscribe(() => undefined);
    assert.ok(/\/dashboard$/.test(last(http).url));
});
it('ApiService surfaces 403 from an admin route as an ApiError', () => {
    const s = new session_service_1.SessionService();
    s.start('t', { id: 1, username: 'v', fullName: 'V', role: 'viewer' });
    const api = new api_service_1.ApiService(fakeHttp(() => errHttp(403, 'forbidden')), s);
    let err = null;
    api.users().subscribe(() => undefined, e => { err = e; });
    assert.strictEqual(err.status, 403);
    assert.strictEqual(s.isLoggedIn, true);
});
it('menuFor restricts admin pages by role', () => {
    const labels = (r) => helpers_1.menuFor(r).map(m => m.label);
    assert.ok(labels('admin').indexOf('Users') >= 0 && labels('admin').indexOf('Jobs') >= 0);
    assert.ok(labels('agent').indexOf('Billing') >= 0 && labels('agent').indexOf('Jobs') < 0);
    assert.ok(labels('viewer').indexOf('Billing') < 0 && labels('viewer').indexOf('Audit') < 0);
    assert.deepStrictEqual(helpers_1.menuFor(null), []);
});
it('policyActions follows status and role', () => {
    assert.strictEqual(helpers_1.policyActions('bound', 'agent').endorse, true);
    assert.strictEqual(helpers_1.policyActions('bound', 'viewer').endorse, false);
    assert.strictEqual(helpers_1.policyActions('cancelled', 'underwriter').reinstate, true);
    assert.strictEqual(helpers_1.policyActions('cancelled', 'admin').reinstate, false);
    assert.strictEqual(helpers_1.policyActions('bound', 'underwriter').invoice, false);
    assert.strictEqual(helpers_1.policyActions('referred', 'admin').cancel, false);
});
it('invoice helpers', () => {
    const rows = [
        { amountCents: 1000, paidCents: 400, status: 'open' },
        { amountCents: 500, paidCents: 500, status: 'paid' },
        { amountCents: 300, paidCents: 0, status: 'void' }
    ];
    assert.strictEqual(helpers_1.invoiceBalance(rows[0]), 600);
    assert.strictEqual(helpers_1.invoiceBalance({ amountCents: 5, paidCents: 9 }), 0);
    assert.strictEqual(helpers_1.totalOutstanding(rows), 600);
    assert.strictEqual(helpers_1.invoiceLabel('paid', 0), 'Paid');
    assert.strictEqual(helpers_1.invoiceLabel('void', 5), 'Void');
    assert.strictEqual(helpers_1.invoiceLabel('open', 5), 'Open');
    assert.strictEqual(helpers_1.invoiceLabel('open', 0), 'Settled');
});
it('classifyDue and countByDue', () => {
    const today = '2026-03-10';
    const t = (status, dueDate) => ({ status, dueDate });
    assert.strictEqual(helpers_1.classifyDue(t('done', '2020-01-01'), today), 'done');
    assert.strictEqual(helpers_1.classifyDue(t('open', null), today), 'none');
    assert.strictEqual(helpers_1.classifyDue(t('open', '2026-03-09'), today), 'overdue');
    assert.strictEqual(helpers_1.classifyDue(t('open', '2026-03-10'), today), 'today');
    assert.strictEqual(helpers_1.classifyDue(t('open', '2026-03-17'), today), 'soon');
    assert.strictEqual(helpers_1.classifyDue(t('open', '2026-03-18'), today), 'later');
    const c = helpers_1.countByDue([t('open', '2026-03-01'), t('open', '2026-03-10'), t('done', null)], today);
    assert.strictEqual(c.overdue, 1);
    assert.strictEqual(c.today, 1);
    assert.strictEqual(c.done, 1);
    assert.strictEqual(helpers_1.todayIso(new Date('2026-05-06T10:00:00Z')), '2026-05-06');
});
it('document and id helpers', () => {
    assert.strictEqual(helpers_1.documentProblem('Note', 'text'), null);
    assert.ok(/Title is required/.test(helpers_1.documentProblem(' ', 'x')));
    assert.ok(/Title is longer/.test(helpers_1.documentProblem('x'.repeat(121), 'x')));
    assert.ok(/Content is required/.test(helpers_1.documentProblem('t', '  ')));
    assert.ok(/Content is longer/.test(helpers_1.documentProblem('t', 'x'.repeat(helpers_1.DOC_CONTENT_MAX + 1))));
    assert.strictEqual(helpers_1.isDocEntity('policy'), true);
    assert.strictEqual(helpers_1.isDocEntity('user'), false);
    assert.strictEqual(helpers_1.parseId('12'), 12);
    assert.strictEqual(helpers_1.parseId('0'), null);
    assert.strictEqual(helpers_1.parseId('1x'), null);
    assert.strictEqual(helpers_1.parseId(null), null);
});
it('passwordProblems, jobSummary and lastRunOf', () => {
    assert.deepStrictEqual(helpers_1.passwordProblems('longenough1', 'bob'), []);
    assert.deepStrictEqual(helpers_1.passwordProblems('short'), ['at least 8 characters']);
    assert.deepStrictEqual(helpers_1.passwordProblems('xxBOBxxxx', 'bob'), ['must not contain the username']);
    const runs = [
        { id: 1, job: 'expire', outcome: 'ok', affected: 3 },
        { id: 2, job: 'invoice', outcome: 'failed', affected: 0 },
        { id: 3, job: 'expire', outcome: 'ok', affected: 2 }
    ];
    assert.deepStrictEqual(helpers_1.jobSummary(runs), { ok: 2, failed: 1, affected: 5 });
    assert.strictEqual(helpers_1.lastRunOf(runs, 'expire').id, 3);
    assert.strictEqual(helpers_1.lastRunOf(runs, 'closeclaims'), null);
});
it('ActionState blocks double submits and reports outcomes', () => {
    const st = new action_state_1.ActionState();
    const subj = new rxjs_1.Subject();
    let after = 0;
    assert.strictEqual(st.run(subj, r => 'done ' + r, () => { after++; }), true);
    assert.strictEqual(st.busy, true);
    assert.strictEqual(st.run(subj, 'again'), false);
    subj.next(7);
    assert.strictEqual(st.busy, false);
    assert.strictEqual(st.message, 'done 7');
    assert.strictEqual(st.kind, 'ok');
    assert.strictEqual(after, 1);
    st.run(rxjs_1.throwError(new api_service_1.ApiError(409, 'duplicate')), 'x');
    assert.strictEqual(st.kind, 'error');
    assert.strictEqual(st.message, 'duplicate');
    assert.strictEqual(st.busy, false);
    let got = 0;
    st.load(rxjs_1.of(5), v => { got = v; });
    assert.strictEqual(got, 5);
    assert.strictEqual(st.loading, false);
    st.load(rxjs_1.throwError(new api_service_1.ApiError(500, 'boom')), () => undefined);
    assert.strictEqual(st.message, 'boom');
});
const failed = results.filter(r => !r.ok);
results.forEach(r => console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
