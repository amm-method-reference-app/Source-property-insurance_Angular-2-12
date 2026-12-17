// Node-run specs (no browser). Covers pure logic, SessionService and ApiService with a fake HttpClient.
import 'core-js/es6/reflect';
import 'core-js/es7/reflect';
import 'zone.js/dist/zone-node';
import * as assert from 'assert';
import { FormControl } from '@angular/forms';
import { Observable, of, throwError } from 'rxjs';
import { parseMoneyToCents, formatCents } from '../src/app/core/money';
import { csvEscape, toCsv } from '../src/app/core/csv';
import { moneyValidator, yearValidator, dateValidator } from '../src/app/core/validators';
import { SessionService } from '../src/app/core/session.service';
import { ApiService, ApiError } from '../src/app/core/api.service';
import { todayIso, isIsoDate, addDays, daysBetween, formatTimestamp } from '../src/app/core/dates';
import { sortRows, textFilter, paginate, TableView } from '../src/app/core/table';
import { ViewState, messageOf } from '../src/app/core/view-state';
import { visibleMenu } from '../src/app/core/menu';
import { allowedActions } from '../src/app/core/policy-rules';
import { balanceCents, isOverdue, summarize, validatePayment } from '../src/app/core/invoice-math';
import { isTaskOverdue, orderTasks, canCompleteTask, taskLink } from '../src/app/core/task-rules';
import { validateDocument, preview, isDocEntity, MAX_DOC_CHARS } from '../src/app/core/doc-rules';
import { checkPassword } from '../src/app/core/password-rules';
import { describeJob, lastRuns } from '../src/app/core/job-info';
import { dashboardCards } from '../src/app/core/dashboard';
import { InvoiceRow, TaskRow, JobRun, User } from '../src/app/core/models';

const results: { name: string; ok: boolean; err?: string }[] = [];
function it(name: string, fn: () => void): void {
  try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, err: String(e && e.message) }); }
}

it('parseMoneyToCents accepts valid and rejects invalid', () => {
  assert.strictEqual(parseMoneyToCents('10.05'), 1005);
  assert.strictEqual(parseMoneyToCents('0.1'), 10);
  assert.strictEqual(parseMoneyToCents('12'), 1200);
  assert.strictEqual(parseMoneyToCents('1.234'), null);
  assert.strictEqual(parseMoneyToCents('-5'), null);
  assert.strictEqual(parseMoneyToCents(''), null);
});

it('formatCents groups thousands and pads', () => {
  assert.strictEqual(formatCents(123456789), '1,234,567.89');
  assert.strictEqual(formatCents(5), '0.05');
  assert.strictEqual(formatCents(-250), '-2.50');
});

it('csvEscape quotes commas, quotes and newlines', () => {
  assert.strictEqual(csvEscape('a,b'), '"a,b"');
  assert.strictEqual(csvEscape('say "hi"'), '"say ""hi"""');
  assert.strictEqual(csvEscape('x\ny'), '"x\ny"');
  assert.strictEqual(csvEscape(null), '');
  assert.strictEqual(toCsv(['a', 'b'], [['1', 'x,y']]), 'a,b\n1,"x,y"\n');
});

it('moneyValidator', () => {
  assert.strictEqual(moneyValidator(new FormControl('100.00')), null);
  assert.deepStrictEqual(moneyValidator(new FormControl('0')), { money: true });
  assert.deepStrictEqual(moneyValidator(new FormControl('abc')), { money: true });
});

it('yearValidator and dateValidator', () => {
  assert.strictEqual(yearValidator(new FormControl('1999')), null);
  assert.deepStrictEqual(yearValidator(new FormControl('1700')), { year: true });
  assert.deepStrictEqual(yearValidator(new FormControl('2999')), { year: true });
  assert.strictEqual(dateValidator(new FormControl('2026-02-28')), null);
  assert.deepStrictEqual(dateValidator(new FormControl('2026-02-30')), { date: true });
  assert.deepStrictEqual(dateValidator(new FormControl('28/02/2026')), { date: true });
});

it('SessionService tracks user, roles and clears', () => {
  const s = new SessionService();
  let last: any = 'unset';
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

// Fake HttpClient: records calls and returns Observable.of(body) or throwError(httpErrorLike).
function fakeHttp(respond: (method: string, url: string, body?: any) => { body?: any; error?: any }) {
  const calls: any[] = [];
  const build = (method: string) => (url: string, a: any, b?: any) => {
    const isPost = method === 'post';
    const body = isPost ? a : undefined;
    const options = isPost ? b : a;
    calls.push({ method, url, body, auth: options.headers.get('Authorization') });
    const r = respond(method, url, body);
    return r.error ? throwError(r.error) : of(r.body);
  };
  return { calls, get: build('get'), post: build('post') } as any;
}
const httpErr = (status: number, error: string) => ({ status, error: { error } });

it('ApiService sends bearer token and parses JSON', () => {
  const s = new SessionService();
  s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
  const http = fakeHttp(() => ({ body: [{ id: 1, fullName: 'X', email: 'x@y.z' }] }));
  const api = new ApiService(http, s);
  let rows: any[] = [];
  api.customers('a b').subscribe(r => { rows = r; });
  assert.strictEqual(rows.length, 1);
  assert.strictEqual(http.calls[0].auth, 'Bearer abc');
  assert.ok(/q=a%20b$/.test(http.calls[0].url));
});

it('ApiService maps 401 to ApiError and clears the session', () => {
  const s = new SessionService();
  s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
  const http = fakeHttp(() => ({ error: httpErr(401, 'session missing or expired') }));
  const api = new ApiService(http, s);
  let err: any = null;
  api.claims().subscribe(() => undefined, e => { err = e; });
  assert.ok(err instanceof ApiError);
  assert.strictEqual(err.status, 401);
  assert.strictEqual(err.message, 'session missing or expired');
  assert.strictEqual(s.isLoggedIn, false);
});

it('ApiService reports an unreachable server with a safe message', () => {
  const s = new SessionService();
  const http = fakeHttp(() => ({ error: { status: 0, error: null } }));
  const api = new ApiService(http, s);
  let err: any = null;
  api.policies().subscribe(() => undefined, e => { err = e; });
  assert.strictEqual(err.message, 'Cannot reach the server');
});

it('ApiService posts JSON bodies for bind and payment', () => {
  const s = new SessionService();
  s.start('t', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
  const http = fakeHttp(() => ({ body: { ok: true } }));
  const api = new ApiService(http, s);
  api.bind(5, '1000.00', '2026-01-01').subscribe(() => undefined);
  api.payClaim(9, '12.50').subscribe(() => undefined);
  assert.deepStrictEqual(http.calls[0].body, { propertyId: 5, coverageLimit: '1000.00', effectiveDate: '2026-01-01' });
  assert.ok(/\/claims\/9\/payments$/.test(http.calls[1].url));
  assert.deepStrictEqual(http.calls[1].body, { amount: '12.50' });
});

const inv = (id: number, amount: number, paid: number, due: string, status: any = 'open'): InvoiceRow =>
  ({ id, policyNo: 'P' + id, amountCents: amount, paidCents: paid, dueDate: due, status });
const task = (id: number, status: any, due: string | null, assignee = 'a'): TaskRow =>
  ({ id, title: 't' + id, entity: null, entityId: null, assignee, dueDate: due, status });
const adminUser: User = { id: 1, username: 'a', fullName: 'A', role: 'admin' };

it('date helpers are UTC-stable', () => {
  assert.strictEqual(todayIso(new Date('2026-03-04T23:59:59Z')), '2026-03-04');
  assert.ok(isIsoDate('2024-02-29'));
  assert.ok(!isIsoDate('2025-02-29'));
  assert.ok(!isIsoDate('2025-2-9'));
  assert.strictEqual(addDays('2026-02-27', 3), '2026-03-02');
  assert.strictEqual(daysBetween('2026-01-01', '2026-03-01'), 59);
  assert.strictEqual(formatTimestamp('2026-01-02T03:04:05Z'), '2026-01-02 03:04');
  assert.strictEqual(formatTimestamp(null), '');
});

it('table helpers sort, filter and paginate', () => {
  const rows = [{ n: 'b', v: 2 }, { n: 'a', v: null as any }, { n: 'c', v: 1 }];
  assert.deepStrictEqual(sortRows(rows, 'v').map(r => r.n), ['c', 'b', 'a']);
  assert.deepStrictEqual(sortRows(rows, 'v', 'desc').map(r => r.n), ['b', 'c', 'a']);
  assert.deepStrictEqual(textFilter(rows, ' B ', ['n']).map(r => r.n), ['b']);
  assert.strictEqual(textFilter(rows, '', ['n']).length, 3);
  const pg = paginate([1, 2, 3, 4, 5], 9, 2);
  assert.deepStrictEqual([pg.page, pg.pages, pg.items.length], [3, 3, 1]);
  assert.strictEqual(paginate([], 1, 5).pages, 1);
});

it('TableView memoises and resets paging on change', () => {
  const t = new TableView<{ n: number }>(['n'], 2);
  t.setRows([{ n: 1 }, { n: 2 }, { n: 3 }]);
  const first = t.view();
  assert.strictEqual(t.view(), first);
  t.page = 2;
  assert.strictEqual(t.view().items.length, 1);
  t.sortBy('n'); t.sortBy('n');
  assert.strictEqual(t.dir, 'desc');
  assert.strictEqual(t.page, 1);
  assert.strictEqual(t.view().items[0].n, 3);
  assert.strictEqual(t.indicator('n'), ' (desc)');
  t.setFilter('big', r => r.n > 1);
  assert.strictEqual(t.view().total, 2);
});

it('ViewState blocks duplicate submits and records errors', () => {
  const vs = new ViewState();
  const pending = new Observable<number>(() => undefined);
  assert.ok(vs.submit(pending, 'x'));
  assert.ok(vs.busy);
  assert.strictEqual(vs.submit(of(1), 'y'), false);
  const vs2 = new ViewState();
  let done = 0;
  vs2.submit(of(5), r => 'got ' + r, () => { done++; });
  assert.strictEqual(vs2.ok, 'got 5');
  assert.ok(!vs2.busy && done === 1);
  vs2.submit(throwError(new Error('boom')), 'no');
  assert.strictEqual(vs2.error, 'boom');
  assert.strictEqual(messageOf(null), 'Unexpected error');
  let data = 0;
  const vs3 = new ViewState();
  vs3.load(of(7), d => { data = d; });
  assert.ok(!vs3.loading && data === 7);
  vs3.load(throwError({ message: 'bad' }), () => undefined);
  assert.strictEqual(vs3.error, 'bad');
});

it('menu shows admin links only to admins', () => {
  const paths = (r: any) => visibleMenu(r).map(m => m.path);
  assert.ok(paths('admin').indexOf('/users') >= 0);
  assert.ok(paths('agent').indexOf('/users') < 0 && paths('agent').indexOf('/audit') < 0);
  assert.ok(paths('viewer').indexOf('/dashboard') >= 0);
  assert.deepStrictEqual(visibleMenu(null), []);
});

it('allowedActions follows status and role', () => {
  assert.deepStrictEqual(allowedActions('bound', 'agent'), ['endorse', 'renew', 'cancel', 'invoice']);
  assert.deepStrictEqual(allowedActions('bound', 'underwriter'), ['endorse', 'renew', 'cancel']);
  assert.deepStrictEqual(allowedActions('bound', 'viewer'), []);
  assert.deepStrictEqual(allowedActions('referred', 'underwriter'), ['approve', 'decline']);
  assert.deepStrictEqual(allowedActions('referred', 'agent'), []);
  assert.deepStrictEqual(allowedActions('cancelled', 'underwriter'), ['reinstate']);
  assert.deepStrictEqual(allowedActions('bound', null), []);
});

it('invoice math summarises and validates payments', () => {
  const rows = [inv(1, 10000, 2500, '2026-01-01'), inv(2, 5000, 5000, '2026-01-01', 'paid'), inv(3, 7000, 0, '2099-01-01')];
  assert.strictEqual(balanceCents(rows[0]), 7500);
  assert.ok(isOverdue(rows[0], '2026-06-01') && !isOverdue(rows[1], '2026-06-01') && !isOverdue(rows[2], '2026-06-01'));
  assert.deepStrictEqual(summarize(rows, '2026-06-01'), { openCount: 2, outstandingCents: 14500, overdueCents: 7500, paidCents: 7500 });
  assert.ok(validatePayment(rows[0], '75.00').ok);
  assert.ok(!validatePayment(rows[0], '75.01').ok);
  assert.ok(!validatePayment(rows[0], '0').ok);
  assert.ok(!validatePayment(rows[0], 'abc').ok);
  assert.strictEqual(validatePayment(rows[1], '1.00').error, 'Invoice is paid');
});

it('task rules order, link and permit completion', () => {
  const rows = [task(1, 'done', '2026-01-01'), task(2, 'open', null), task(3, 'open', '2026-05-01'), task(4, 'open', '2026-02-01')];
  assert.deepStrictEqual(orderTasks(rows).map(t => t.id), [4, 3, 2, 1]);
  assert.ok(isTaskOverdue(rows[3], '2026-03-01') && !isTaskOverdue(rows[0], '2026-03-01') && !isTaskOverdue(rows[1], '2026-03-01'));
  const mine = task(5, 'open', null, 'a');
  const theirs = task(6, 'open', null, 'z');
  const agent: User = { id: 2, username: 'a', fullName: 'A', role: 'agent' };
  assert.ok(canCompleteTask(mine, agent) && !canCompleteTask(theirs, agent) && canCompleteTask(theirs, adminUser));
  assert.ok(!canCompleteTask(rows[0], adminUser) && !canCompleteTask(mine, null));
  assert.deepStrictEqual(taskLink({ ...mine, entity: 'policy', entityId: '12' }), ['/policies', '12']);
  assert.strictEqual(taskLink(mine), null);
});

it('document rules validate and preview text', () => {
  assert.ok(validateDocument('', 'x'));
  assert.ok(validateDocument('t', ''));
  assert.ok(validateDocument('t', 'x'.repeat(MAX_DOC_CHARS + 1)));
  assert.ok(validateDocument('x'.repeat(201), 'c'));
  assert.strictEqual(validateDocument('t', '<b>ok</b>'), '');
  assert.strictEqual(preview('a  b\n c', 80), 'a b c');
  assert.strictEqual(preview('x'.repeat(100), 10), 'xxxxxxx...');
  assert.ok(isDocEntity('claim') && !isDocEntity('user'));
});

it('password rules flag weak choices', () => {
  assert.deepStrictEqual(checkPassword('Abcdef12', 'bob'), []);
  assert.ok(checkPassword('short1').length > 0);
  assert.ok(checkPassword('onlyletters').some(p => /digits/.test(p)));
  assert.ok(checkPassword('bob12345', 'BOB').some(p => /username/.test(p)));
});

it('job info and dashboard cards', () => {
  assert.ok(/expiry/.test(describeJob('expire')));
  assert.strictEqual(describeJob('nope'), 'No description available.');
  const runs: JobRun[] = [
    { id: 3, job: 'expire', startedAt: 'b', affected: 2, outcome: 'ok', detail: null },
    { id: 1, job: 'expire', startedAt: 'a', affected: 9, outcome: 'ok', detail: null }];
  assert.strictEqual(lastRuns(runs).expire.id, 3);
  const cards = dashboardCards({ customers: 3, boundPolicies: 2, referredPolicies: 1, openClaims: 4, outstandingCents: 123456, openTasks: 5 });
  assert.strictEqual(cards.length, 6);
  assert.strictEqual(cards[4].value, formatCents(123456));
});

it('ApiService new endpoints use the right verbs, URLs and bodies', () => {
  const s = new SessionService();
  s.start('t', adminUser);
  const http = fakeHttp(() => ({ body: {} }));
  const api = new ApiService(http, s);
  const go = (o: Observable<any>) => o.subscribe(() => undefined);
  go(api.dashboard()); go(api.customer(3)); go(api.policy(4));
  go(api.endorse(4, '300000.00')); go(api.renew(4)); go(api.reinstate(4));
  go(api.invoices()); go(api.invoices('open')); go(api.createInvoice(4)); go(api.payInvoice(8, '1.50'));
  go(api.tasks(true)); go(api.tasks(false)); go(api.createTask({ title: 'x' })); go(api.completeTask(2));
  go(api.documents('policy', 4)); go(api.document(6)); go(api.addDocument('claim', 1, 't', 'c'));
  go(api.jobs()); go(api.runJob('expire')); go(api.users()); go(api.setUserActive(3, false));
  go(api.resetPassword(3, 'Newpass12')); go(api.changePassword('o', 'n'));
  const seen = http.calls.map((c: any) => c.method + ' ' + c.url.replace(/^.*\/api/, ''));
  assert.deepStrictEqual(seen, [
    'get /dashboard', 'get /customers/3', 'get /policies/4',
    'post /policies/4/endorse', 'post /policies/4/renew', 'post /policies/4/reinstate',
    'get /invoices', 'get /invoices?status=open', 'post /invoices', 'post /invoices/8/payments',
    'get /tasks?mine=1', 'get /tasks', 'post /tasks', 'post /tasks/2/complete',
    'get /documents?entity=policy&entityId=4', 'get /documents/6', 'post /documents',
    'get /jobs', 'post /jobs/expire/run', 'get /users', 'post /users/3/active',
    'post /users/3/reset-password', 'post /password']);
  const body = (i: number) => http.calls[i].body;
  assert.deepStrictEqual(body(3), { coverageLimit: '300000.00' });
  assert.deepStrictEqual(body(8), { policyId: 4 });
  assert.deepStrictEqual(body(9), { amount: '1.50' });
  assert.deepStrictEqual(body(16), { entity: 'claim', entityId: 1, title: 't', content: 'c' });
  assert.deepStrictEqual(body(20), { active: false });
  assert.deepStrictEqual(body(21), { newPassword: 'Newpass12' });
  assert.deepStrictEqual(body(22), { oldPassword: 'o', newPassword: 'n' });
  assert.ok(http.calls.every((c: any) => c.auth === 'Bearer t'));
});

const failed = results.filter(r => !r.ok);
results.forEach(r => console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
