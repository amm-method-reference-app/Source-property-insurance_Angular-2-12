// Node-run specs (no browser). Covers pure logic, SessionService and ApiService with a fake Http.
import 'core-js/es6/reflect';
import 'core-js/es7/reflect';
import 'zone.js/dist/zone-node';
import * as assert from 'assert';
import { FormControl } from '@angular/forms';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/observable/of';
import 'rxjs/add/observable/throw';
import { parseMoneyToCents, formatCents } from '../src/app/core/money';
import { csvEscape, toCsv } from '../src/app/core/csv';
import { moneyValidator, yearValidator, dateValidator } from '../src/app/core/validators';
import { SessionService } from '../src/app/core/session.service';
import { ApiService, ApiError } from '../src/app/core/api.service';
import * as H from '../src/app/core/helpers';
import { BusyTracker } from '../src/app/shared/busy';
import { ConfirmService } from '../src/app/shared/confirm.service';
import { MoneyPipe, StatusClassPipe, DateTimePipe } from '../src/app/shared/status.pipe';
import { AuthGuard } from '../src/app/core/auth.guard';
import { IdleService, IDLE_LIMIT_MS, IDLE_WARN_MS } from '../src/app/core/idle.service';
import { isValidDate } from '../src/app/core/validators';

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

// A fake Http that records calls and returns a canned response or error.
function fakeHttp(respond: (method: string, url: string, body?: string, headers?: any) => any) {
  const calls: any[] = [];
  const build = (method: string) => (url: string, a: any, b?: any) => {
    const body = method === 'post' ? a : undefined;
    const options = method === 'post' ? b : a;
    calls.push({ method, url, body, auth: options.headers.get('Authorization') });
    const r = respond(method, url, body);
    return r.error ? Observable.throw(r.error) : Observable.of(r);
  };
  return { calls, get: build('get'), post: build('post') } as any;
}
const okResponse = (data: any) => ({ json: () => data, text: () => String(data), status: 200 });
const errResponse = (status: number, error: string) => ({ error: { status, json: () => ({ error }) } });

it('ApiService sends bearer token and parses JSON', () => {
  const s = new SessionService();
  s.start('abc', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
  const http = fakeHttp(() => okResponse([{ id: 1, fullName: 'X', email: 'x@y.z' }]));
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
  const http = fakeHttp(() => errResponse(401, 'session missing or expired'));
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
  const http = fakeHttp(() => ({ error: { status: 0, json: () => { throw new Error('x'); } } }));
  const api = new ApiService(http, s);
  let err: any = null;
  api.policies().subscribe(() => undefined, e => { err = e; });
  assert.strictEqual(err.message, 'Cannot reach the server');
});

it('ApiService posts JSON bodies for bind and payment', () => {
  const s = new SessionService();
  s.start('t', { id: 1, username: 'a', fullName: 'A', role: 'admin' });
  const http = fakeHttp(() => okResponse({ ok: true }));
  const api = new ApiService(http, s);
  api.bind(5, '1000.00', '2026-01-01').subscribe(() => undefined);
  api.payClaim(9, '12.50').subscribe(() => undefined);
  assert.deepStrictEqual(JSON.parse(http.calls[0].body), { propertyId: 5, coverageLimit: '1000.00', effectiveDate: '2026-01-01' });
  assert.ok(/\/claims\/9\/payments$/.test(http.calls[1].url));
  assert.deepStrictEqual(JSON.parse(http.calls[1].body), { amount: '12.50' });
});

const inv = (id: number, amount: number, paid: number, due: string, status = 'open') =>
  ({ id, policyNo: 'P' + id, amountCents: amount, paidCents: paid, dueDate: due, status });

it('invoice helpers compute balance, overdue and outstanding', () => {
  assert.strictEqual(H.invoiceBalance(inv(1, 1000, 250, '2026-01-01')), 750);
  assert.strictEqual(H.isOverdue(inv(1, 1000, 0, '2026-01-01'), '2026-01-02'), true);
  assert.strictEqual(H.isOverdue(inv(1, 1000, 0, '2026-01-02'), '2026-01-02'), false);
  assert.strictEqual(H.isOverdue(inv(1, 1000, 1000, '2026-01-01', 'paid'), '2026-02-01'), false);
  assert.strictEqual(H.totalOutstanding([inv(1, 1000, 250, 'x'), inv(2, 500, 500, 'x', 'paid'), inv(3, 300, 0, 'x')]), 1050);
});

it('date helpers use calendar days', () => {
  const from = new Date(2026, 0, 10, 15, 0, 0);
  assert.strictEqual(H.todayIso(from), '2026-01-10');
  assert.strictEqual(H.daysUntil('2026-01-15', from), 5);
  assert.strictEqual(H.daysUntil('2026-01-05', from), -5);
  assert.strictEqual(H.renewalOpen('2026-03-01', from), true);
  assert.strictEqual(H.renewalOpen('2026-06-01', from), false);
  assert.strictEqual(isValidDate('2026-02-29'), false);
  assert.strictEqual(isValidDate('2028-02-29'), true);
});

it('text helpers: statusClass, pluralize, safeText, jobLabel', () => {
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

it('sortTasks puts open tasks first, then by due date', () => {
  const t = (id: number, due: string | null, status: string) => ({ id, title: 't' + id, entity: null as string | null, entityId: null as string | null, assignee: 'a', dueDate: due, status });
  const out = H.sortTasks([t(1, null, 'open'), t(2, '2026-05-01', 'done'), t(3, '2026-04-01', 'open'), t(4, '2026-03-01', 'open')]);
  assert.deepStrictEqual(out.map(x => x.id), [4, 3, 1, 2]);
});

it('visibleMenu filters by role', () => {
  const admin = H.visibleMenu(H.MENU, 'admin').map(m => m.label);
  const viewer = H.visibleMenu(H.MENU, 'viewer').map(m => m.label);
  assert.ok(admin.indexOf('Jobs') >= 0 && admin.indexOf('Audit') >= 0 && admin.indexOf('Users') >= 0);
  assert.ok(viewer.indexOf('Jobs') < 0 && viewer.indexOf('Billing') < 0 && viewer.indexOf('Dashboard') >= 0);
  assert.strictEqual(H.visibleMenu(H.MENU, null).filter(m => m.roles).length, 0);
  assert.ok(H.visibleMenu(H.MENU, 'adjuster').some(m => m.label === 'Billing'));
});

it('passwordProblem checks length, match and character mix', () => {
  assert.ok(H.passwordProblem('short1', 'short1'));
  assert.ok(H.passwordProblem('longenough1', 'different1'));
  assert.ok(H.passwordProblem('onlyletters', 'onlyletters'));
  assert.ok(H.passwordProblem('12345678', '12345678'));
  assert.strictEqual(H.passwordProblem('goodpass1', 'goodpass1'), null);
});

it('paginate and pageCount handle edges', () => {
  const rows = [1, 2, 3, 4, 5];
  assert.deepStrictEqual(H.paginate(rows, 0, 2), [1, 2]);
  assert.deepStrictEqual(H.paginate(rows, 2, 2), [5]);
  assert.deepStrictEqual(H.paginate(rows, 9, 2), []);
  assert.deepStrictEqual(H.paginate(rows, -1, 2), [1, 2]);
  assert.strictEqual(H.pageCount(0, 20), 1);
  assert.strictEqual(H.pageCount(41, 20), 3);
});

it('sortBy is stable and handles numbers, text and direction', () => {
  const rows = [{ n: 'b', v: 2 }, { n: 'A', v: 2 }, { n: 'c', v: 10 }];
  assert.deepStrictEqual(H.sortBy(rows, 'v').map(r => r.n), ['b', 'A', 'c']);
  assert.deepStrictEqual(H.sortBy(rows, 'v', 'desc').map(r => r.n), ['c', 'b', 'A']);
  assert.deepStrictEqual(H.sortBy(rows, 'n').map(r => r.n), ['A', 'b', 'c']);
  assert.deepStrictEqual(rows.map(r => r.n), ['b', 'A', 'c']);
  assert.strictEqual(H.nextDir('v', 'v', 'asc'), 'desc');
  assert.strictEqual(H.nextDir('v', 'n', 'desc'), 'asc');
});

it('matchesText, tally and lossRatio', () => {
  assert.strictEqual(H.matchesText(['Ann Lee', 'ann@x.com'], ' LEE '), true);
  assert.strictEqual(H.matchesText(['Ann'], 'zed'), false);
  assert.strictEqual(H.matchesText(['Ann'], ''), true);
  const t = H.tally([{ s: 'b', c: 5 }, { s: 'a', c: 1 }, { s: 'b', c: 2 }], r => r.s, r => r.c);
  assert.deepStrictEqual(t, [{ label: 'a', count: 1, cents: 1 }, { label: 'b', count: 2, cents: 7 }]);
  assert.strictEqual(H.lossRatio(250, 1000), 25);
  assert.strictEqual(H.lossRatio(1, 3), 33.3);
  assert.strictEqual(H.lossRatio(5, 0), 0);
});

it('auditCsvRows shapes rows for export', () => {
  const out = H.auditCsvRows([{ at: 't', username: 'u', action: 'a', entity: 'policy', entity_id: '7', outcome: 'ok' }]);
  assert.deepStrictEqual(out, [['t', 'u', 'a', 'policy 7', 'ok']]);
});

it('idleState moves from active to warn to expired', () => {
  assert.strictEqual(H.idleState(0, 1000, IDLE_LIMIT_MS, IDLE_WARN_MS), 'active');
  assert.strictEqual(H.idleState(0, IDLE_LIMIT_MS - IDLE_WARN_MS, IDLE_LIMIT_MS, IDLE_WARN_MS), 'warn');
  assert.strictEqual(H.idleState(0, IDLE_LIMIT_MS, IDLE_LIMIT_MS, IDLE_WARN_MS), 'expired');
});

it('pipes format money, status and dates', () => {
  assert.strictEqual(new MoneyPipe().transform(123456), '1,234.56');
  assert.strictEqual(new MoneyPipe().transform(null as any), '');
  assert.ok(/^status /.test(new StatusClassPipe().transform('bound')));
  assert.strictEqual(typeof new DateTimePipe().transform('2026-01-02T03:04:05.000Z'), 'string');
});

it('BusyTracker blocks duplicate submits and reports errors', () => {
  const b = new BusyTracker();
  let calls = 0;
  let deliver: (v: number) => void = () => undefined;
  const pending = () => { calls++; return new Observable<number>(o => { deliver = v => { o.next(v); o.complete(); }; }); };
  let got = 0;
  assert.strictEqual(b.run(pending, v => { got = v; }, v => 'saved ' + v), true);
  assert.strictEqual(b.busy, true);
  assert.strictEqual(b.run(pending, () => undefined), false);
  assert.strictEqual(calls, 1);
  deliver(7);
  assert.strictEqual(b.busy, false);
  assert.strictEqual(got, 7);
  assert.strictEqual(b.message, 'saved 7');
  assert.strictEqual(b.kind, 'ok');
  b.run(() => Observable.throw(new Error('boom')), () => undefined);
  assert.strictEqual(b.busy, false);
  assert.strictEqual(b.kind, 'error');
  assert.strictEqual(b.message, 'boom');
});

it('ConfirmService only runs the action on accept', () => {
  const c = new ConfirmService();
  let n = 0;
  c.ask('Sure?', () => { n++; });
  assert.strictEqual(c.current && c.current.message, 'Sure?');
  c.cancel();
  assert.strictEqual(n, 0);
  assert.strictEqual(c.current, null);
  c.ask('Sure?', () => { n++; }, 'Yes');
  assert.strictEqual(c.current && c.current.confirmLabel, 'Yes');
  c.accept();
  assert.strictEqual(n, 1);
  assert.strictEqual(c.current, null);
  c.accept();
  assert.strictEqual(n, 1);
});

function guardFor(role: any, roles?: string[]) {
  const s = new SessionService();
  if (role) { s.start('t', { id: 1, username: 'u', fullName: 'U', role }); }
  const nav: any[] = [];
  const g = new AuthGuard(s, { navigate: (x: any) => nav.push(x) } as any);
  return { allowed: g.canActivate({ data: roles ? { roles } : {} } as any), nav };
}

it('AuthGuard redirects anonymous users and wrong roles', () => {
  assert.deepStrictEqual(guardFor(null), { allowed: false, nav: [['/login']] });
  assert.deepStrictEqual(guardFor('viewer', ['admin']), { allowed: false, nav: [['/home']] });
  assert.strictEqual(guardFor('admin', ['admin']).allowed, true);
  assert.strictEqual(guardFor('viewer').allowed, true);
});

it('IdleService signs out after the limit and warns before it', () => {
  const s = new SessionService();
  s.start('t', { id: 1, username: 'u', fullName: 'U', role: 'agent' });
  const nav: any[] = [];
  const http = fakeHttp(() => okResponse({ ok: true }));
  const idle = new IdleService(s, new ApiService(http, s), { navigate: (x: any) => nav.push(x) } as any, {} as any);
  const t0 = Date.now();
  idle.check(t0 + 1000);
  assert.strictEqual(idle.warning, false);
  idle.check(t0 + IDLE_LIMIT_MS - IDLE_WARN_MS + 1000);
  assert.strictEqual(idle.warning, true);
  assert.strictEqual(s.isLoggedIn, true);
  idle.check(t0 + IDLE_LIMIT_MS + 1000);
  assert.strictEqual(s.isLoggedIn, false);
  assert.strictEqual(idle.warning, false);
  assert.deepStrictEqual(nav, [['/login']]);
  assert.ok(/\/logout$/.test(http.calls[0].url));
});

function apiWith(role: any = 'admin') {
  const s = new SessionService();
  s.start('tok', { id: 1, username: 'a', fullName: 'A', role });
  const http = fakeHttp(() => okResponse({ ok: true }));
  return { api: new ApiService(http, s), http };
}

it('ApiService GET endpoints build the expected URLs', () => {
  const { api, http } = apiWith();
  api.dashboard().subscribe(() => undefined);
  api.customer(4).subscribe(() => undefined);
  api.policy(9).subscribe(() => undefined);
  api.invoices('open').subscribe(() => undefined);
  api.invoices().subscribe(() => undefined);
  api.tasks(true).subscribe(() => undefined);
  api.tasks(false).subscribe(() => undefined);
  api.documents('policy', 3).subscribe(() => undefined);
  api.document(8).subscribe(() => undefined);
  api.jobs().subscribe(() => undefined);
  api.users().subscribe(() => undefined);
  api.audit('a b').subscribe(() => undefined);
  const urls = http.calls.map((c: any) => c.url.replace(/^.*\/api/, ''));
  assert.deepStrictEqual(urls, ['/dashboard', '/customers/4', '/policies/9', '/invoices?status=open', '/invoices', '/tasks?mine=1', '/tasks',
    '/documents?entity=policy&entityId=3', '/documents/8', '/jobs', '/users', '/audit?username=a%20b']);
  assert.ok(http.calls.every((c: any) => c.method === 'get' && c.auth === 'Bearer tok'));
});

it('ApiService POST endpoints send the expected bodies', () => {
  const { api, http } = apiWith();
  api.endorse(2, '300000.00').subscribe(() => undefined);
  api.renew(2).subscribe(() => undefined);
  api.reinstate(2).subscribe(() => undefined);
  api.createInvoice(5).subscribe(() => undefined);
  api.payInvoice(6, '10.00').subscribe(() => undefined);
  api.createTask({ title: 'T', assignee: 'a', dueDate: '2026-01-01' }).subscribe(() => undefined);
  api.completeTask(7).subscribe(() => undefined);
  api.addDocument('claim', 4, 'Note', 'Body').subscribe(() => undefined);
  api.runJob('expire').subscribe(() => undefined);
  api.setUserActive(3, false).subscribe(() => undefined);
  api.resetPassword(3, 'newpass12').subscribe(() => undefined);
  api.changePassword('old', 'newpass12').subscribe(() => undefined);
  const seen = http.calls.map((c: any) => [c.url.replace(/^.*\/api/, ''), JSON.parse(c.body)]);
  assert.deepStrictEqual(seen, [
    ['/policies/2/endorse', { coverageLimit: '300000.00' }], ['/policies/2/renew', {}], ['/policies/2/reinstate', {}],
    ['/invoices', { policyId: 5 }], ['/invoices/6/payments', { amount: '10.00' }],
    ['/tasks', { title: 'T', assignee: 'a', dueDate: '2026-01-01' }], ['/tasks/7/complete', {}],
    ['/documents', { entity: 'claim', entityId: 4, title: 'Note', content: 'Body' }],
    ['/jobs/expire/run', {}], ['/users/3/active', { active: false }], ['/users/3/reset-password', { newPassword: 'newpass12' }],
    ['/password', { oldPassword: 'old', newPassword: 'newpass12' }]]);
});

it('ApiService surfaces server validation errors for new endpoints', () => {
  const s = new SessionService();
  s.start('tok', { id: 1, username: 'a', fullName: 'A', role: 'agent' });
  const api = new ApiService(fakeHttp(() => errResponse(409, 'invoice already exists')), s);
  let err: any = null;
  api.createInvoice(1).subscribe(() => undefined, e => { err = e; });
  assert.strictEqual(err.status, 409);
  assert.strictEqual(err.message, 'invoice already exists');
  assert.strictEqual(s.isLoggedIn, true);
});

const failed = results.filter(r => !r.ok);
results.forEach(r => console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
