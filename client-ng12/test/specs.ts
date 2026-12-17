// Node-run specs (no browser). Mirrors client-ng4 specs; ApiService is exercised through
// HttpClient + AuthInterceptor using a hand-rolled HttpHandler backend.
import { FormControl } from '@angular/forms';
import { HttpClient, HttpErrorResponse, HttpHandler, HttpRequest, HttpResponse, HttpEvent } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import * as assert from 'assert';
import { parseMoneyToCents, formatCents } from '../src/app/core/money';
import { summarizePolicyCsv } from '../src/app/core/report-summary';
import { csvEscape, toCsv, parseCsv } from '../src/app/core/csv';
import { moneyValidator, yearValidator, dateValidator } from '../src/app/core/validators';
import { SessionService } from '../src/app/core/session.service';
import { AuthInterceptor } from '../src/app/core/auth.interceptor';
import { ApiError } from '../src/app/core/api-error';
import { ActivatedRouteSnapshot, Router } from '@angular/router';
import { PermissionGuard } from '../src/app/core/permission.guard';
import { ApiService } from '../src/app/core/api.service';
import { Role, TaskRow } from '../src/app/core/models';
import { hasPermission, menuFor } from '../src/app/core/permissions';
import {
  policyActions, daysBetween, invoiceBalance, checkPayment, totalOutstanding, isOverdue, sortTasks, canCompleteTask,
  summarizeJobs, claimRemaining, checkClaimPayment, filterClaims, filterAudit, paginate, entityLink, passwordProblems, dashboardTiles, cleanDocumentText, todayIso
} from '../src/app/core/workflow';

const results: { name: string; ok: boolean; err?: string }[] = [];
function it(name: string, fn: () => void): void {
  try { fn(); results.push({ name, ok: true }); } catch (e) { results.push({ name, ok: false, err: String((e as Error).message) }); }
}
const user = { id: 1, username: 'a', fullName: 'A', role: 'admin' as const };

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
  let last: unknown = 'unset';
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
function handler(respond: (req: HttpRequest<unknown>) => HttpEvent<unknown> | HttpErrorResponse): { h: HttpHandler; seen: HttpRequest<unknown>[] } {
  const seen: HttpRequest<unknown>[] = [];
  const h: HttpHandler = {
    handle(req: HttpRequest<unknown>): Observable<HttpEvent<unknown>> {
      seen.push(req);
      const r = respond(req);
      return r instanceof HttpErrorResponse ? throwError(r) : of(r);
    }
  };
  return { h, seen };
}

it('interceptor adds bearer token to API calls only', () => {
  const s = new SessionService();
  s.start('abc', user);
  const { h, seen } = handler(() => new HttpResponse({ status: 200, body: [] }));
  const i = new AuthInterceptor(s);
  i.intercept(new HttpRequest('GET', 'http://127.0.0.1:3000/api/claims'), h).subscribe();
  i.intercept(new HttpRequest('GET', 'http://other.test/x'), h).subscribe();
  assert.strictEqual(seen[0].headers.get('Authorization'), 'Bearer abc');
  assert.strictEqual(seen[1].headers.get('Authorization'), null);
});

it('interceptor maps 401 to ApiError and clears the session', () => {
  const s = new SessionService();
  s.start('abc', user);
  const { h } = handler(() => new HttpErrorResponse({ status: 401, error: { error: 'session missing or expired' } }));
  let err: unknown = null;
  new AuthInterceptor(s).intercept(new HttpRequest('GET', 'http://127.0.0.1:3000/api/claims'), h).subscribe({ error: e => { err = e; } });
  assert.ok(err instanceof ApiError);
  assert.strictEqual((err as ApiError).status, 401);
  assert.strictEqual((err as ApiError).message, 'session missing or expired');
  assert.strictEqual(s.isLoggedIn, false);
});

it('interceptor reports an unreachable server with a safe message', () => {
  const s = new SessionService();
  const { h } = handler(() => new HttpErrorResponse({ status: 0, error: new Error('net') }));
  let err: unknown = null;
  new AuthInterceptor(s).intercept(new HttpRequest('GET', 'http://127.0.0.1:3000/api/policies'), h).subscribe({ error: e => { err = e; } });
  assert.strictEqual((err as ApiError).message, 'Cannot reach the server');
});

it('interceptor falls back for a non-JSON error body', () => {
  const s = new SessionService();
  const { h } = handler(() => new HttpErrorResponse({ status: 500, error: '<html>boom</html>' }));
  let err: unknown = null;
  new AuthInterceptor(s).intercept(new HttpRequest('GET', 'http://127.0.0.1:3000/api/policies'), h).subscribe({ error: e => { err = e; } });
  assert.strictEqual((err as ApiError).message, 'Unexpected server response');
});

// ---- widened feature specs: ApiService routes, permissions and workflow helpers ----
function apiWith(body: unknown): { api: ApiService; seen: HttpRequest<unknown>[] } {
  const { h, seen } = handler(() => new HttpResponse({ status: 200, body }));
  return { api: new ApiService(new HttpClient(h)), seen };
}
function last(seen: HttpRequest<unknown>[]): HttpRequest<unknown> { return seen[seen.length - 1]; }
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
  assert.strictEqual(hasPermission('admin', 'job.run'), true);
  assert.strictEqual(hasPermission('admin', 'policy.refer'), false);
  assert.strictEqual(hasPermission('underwriter', 'policy.refer'), true);
  assert.strictEqual(hasPermission('viewer', 'task.write'), false);
  assert.strictEqual(hasPermission(null, 'task.write'), false);
  const paths = (r: Role): string[] => menuFor(r).map(m => m.path);
  assert.ok(paths('admin').includes('/jobs') && paths('admin').includes('/users') && paths('admin').includes('/audit'));
  assert.ok(!paths('agent').includes('/jobs') && !paths('viewer').includes('/audit'));
  assert.deepStrictEqual(menuFor(null), []);
});

it('policyActions follows status, role and dates', () => {
  assert.deepStrictEqual(policyActions('bound', 'agent', '2027-12-01', '2026-12-16'), ['endorse', 'cancel', 'invoice']);
  assert.deepStrictEqual(policyActions('bound', 'admin', '2027-01-10', '2026-12-16'), ['endorse', 'renew', 'cancel', 'invoice']);
  assert.deepStrictEqual(policyActions('bound', 'viewer', '2027-01-10', '2026-12-16'), []);
  assert.deepStrictEqual(policyActions('referred', 'underwriter', '2027-12-01', '2026-12-16'), ['approve', 'decline']);
  assert.deepStrictEqual(policyActions('referred', 'admin', '2027-12-01', '2026-12-16'), []);
  assert.deepStrictEqual(policyActions('cancelled', 'underwriter', '2027-12-01', '2026-12-16'), ['reinstate']);
  assert.deepStrictEqual(policyActions('cancelled', 'underwriter', '2026-01-01', '2026-12-16'), []);
});

it('daysBetween, invoiceBalance, totalOutstanding and checkPayment', () => {
  assert.strictEqual(daysBetween('2026-12-16', '2027-01-15'), 30);
  assert.strictEqual(daysBetween('2026-12-16', '2026-12-10'), -6);
  const open = { amountCents: 10000, paidCents: 2500, status: 'open' };
  assert.strictEqual(invoiceBalance(open), 7500);
  assert.strictEqual(invoiceBalance({ amountCents: 100, paidCents: 300 }), 0);
  assert.strictEqual(checkPayment(open, 7500), null);
  assert.strictEqual(checkPayment(open, 7501), 'Payment exceeds the balance of 75.00');
  assert.strictEqual(checkPayment(open, null), 'Enter a positive amount');
  assert.strictEqual(checkPayment(open, 0), 'Enter a positive amount');
  assert.strictEqual(checkPayment({ ...open, status: 'paid' }, 100), 'Invoice is paid');
  const rows = [
    { id: 1, policyNo: 'P1', amountCents: 10000, paidCents: 2500, dueDate: 'd', status: 'open' as const },
    { id: 2, policyNo: 'P2', amountCents: 500, paidCents: 500, dueDate: 'd', status: 'paid' as const },
    { id: 3, policyNo: 'P3', amountCents: 900, paidCents: 0, dueDate: 'd', status: 'open' as const }
  ];
  assert.strictEqual(totalOutstanding(rows), 8400);
});

const mkTask = (id: number, status: 'open' | 'done', due: string | null, assignee = 'a'): TaskRow =>
  ({ id, title: 't' + id, entity: null, entityId: null, assignee, dueDate: due, status });

it('task helpers: overdue, sort and completion rights', () => {
  assert.strictEqual(isOverdue(mkTask(1, 'open', '2026-12-01'), '2026-12-16'), true);
  assert.strictEqual(isOverdue(mkTask(1, 'open', '2026-12-16'), '2026-12-16'), false);
  assert.strictEqual(isOverdue(mkTask(1, 'done', '2026-12-01'), '2026-12-16'), false);
  assert.strictEqual(isOverdue(mkTask(1, 'open', null), '2026-12-16'), false);
  const sorted = sortTasks([mkTask(1, 'done', '2026-01-01'), mkTask(2, 'open', null), mkTask(3, 'open', '2026-02-01'), mkTask(4, 'open', '2026-02-01')]);
  assert.deepStrictEqual(sorted.map(t => t.id), [3, 4, 2, 1]);
  assert.strictEqual(canCompleteTask(mkTask(1, 'open', null, 'a'), 'a', 'agent'), true);
  assert.strictEqual(canCompleteTask(mkTask(1, 'open', null, 'a'), 'b', 'agent'), false);
  assert.strictEqual(canCompleteTask(mkTask(1, 'open', null, 'a'), 'b', 'admin'), true);
  assert.strictEqual(canCompleteTask(mkTask(1, 'done', null, 'a'), 'a', 'agent'), false);
  assert.strictEqual(canCompleteTask(mkTask(1, 'open', null, 'a'), 'a', 'viewer'), false);
});

it('summarizeJobs aggregates runs per job', () => {
  const runs = [
    { id: 3, job: 'expire', startedAt: '2026-12-03T00:00:00Z', affected: 4, outcome: 'ok', detail: null },
    { id: 2, job: 'expire', startedAt: '2026-12-02T00:00:00Z', affected: 1, outcome: 'failed', detail: 'x' },
    { id: 1, job: 'invoice', startedAt: '2026-12-01T00:00:00Z', affected: 9, outcome: 'ok', detail: null }
  ];
  const s = summarizeJobs(['expire', 'invoice', 'closeclaims'], runs);
  assert.deepStrictEqual(s[0], { job: 'expire', runs: 2, failures: 1, lastRun: '2026-12-03T00:00:00Z', lastAffected: 4 });
  assert.strictEqual(s[1].lastAffected, 9);
  assert.deepStrictEqual(s[2], { job: 'closeclaims', runs: 0, failures: 0, lastRun: null, lastAffected: 0 });
});

it('passwordProblems, dashboardTiles, cleanDocumentText and todayIso', () => {
  assert.deepStrictEqual(passwordProblems('abc12345', 'abc12345', 'old'), []);
  assert.deepStrictEqual(passwordProblems('short1', 'short1'), ['At least 8 characters']);
  assert.ok(passwordProblems('onlyletters', 'onlyletters').includes('Use letters and digits'));
  assert.ok(passwordProblems('abc12345', 'abc12346').includes('Confirmation does not match'));
  assert.ok(passwordProblems('abc12345', 'abc12345', 'abc12345').includes('Must differ from the current password'));
  const tiles = dashboardTiles({ customers: 1, boundPolicies: 2, referredPolicies: 3, openClaims: 4, outstandingCents: 123456, openTasks: 6 });
  assert.strictEqual(tiles.length, 6);
  assert.strictEqual(tiles[4].value, '1,234.56');
  assert.strictEqual(tiles[4].link, '/billing');
  assert.strictEqual(cleanDocumentText('a\r\nb\rc\u0000d\te'), 'a\nb\ncd\te');
  assert.strictEqual(cleanDocumentText('<script>x</script>'), '<script>x</script>');
  assert.strictEqual(todayIso(new Date('2026-12-16T23:59:59Z')), '2026-12-16');
});

it('ApiService customer detail URL', () => {
  const { api, seen } = apiWith({});
  api.customer(21).subscribe();
  assert.strictEqual(last(seen).method + ' ' + last(seen).url, 'GET ' + T + '/customers/21');
});

it('paginate clamps pages and slices rows', () => {
  const rows = [1, 2, 3, 4, 5, 6, 7];
  assert.deepStrictEqual(paginate(rows, 1, 3), { items: [1, 2, 3], page: 1, pages: 3, total: 7 });
  assert.deepStrictEqual(paginate(rows, 3, 3).items, [7]);
  assert.strictEqual(paginate(rows, 99, 3).page, 3);
  assert.strictEqual(paginate(rows, -4, 3).page, 1);
  assert.strictEqual(paginate(rows, NaN, 3).page, 1);
  assert.deepStrictEqual(paginate([], 1, 10), { items: [], page: 1, pages: 1, total: 0 });
});

it('entityLink maps linked records to screens', () => {
  assert.deepStrictEqual(entityLink('policy', '12'), ['/policies', '12']);
  assert.deepStrictEqual(entityLink('customer', 4), ['/customers', '4']);
  assert.strictEqual(entityLink('claim', '3'), null);
  assert.strictEqual(entityLink(null, '3'), null);
  assert.strictEqual(entityLink('policy', ''), null);
});

function guardWith(role: Role | null, needs?: string): boolean | string {
  const s = new SessionService();
  if (role) { s.start('t', { id: 1, username: 'u', fullName: 'U', role }); }
  const router = { createUrlTree: (c: string[]) => c.join('/') } as unknown as Router;
  const route = { data: needs ? { needs } : {} } as unknown as ActivatedRouteSnapshot;
  return new PermissionGuard(s, router).canActivate(route) as boolean | string;
}

it('PermissionGuard sends anonymous users to login and others to the dashboard', () => {
  assert.strictEqual(guardWith(null, 'job.run'), '/login');
  assert.strictEqual(guardWith('admin', 'job.run'), true);
  assert.strictEqual(guardWith('agent', 'job.run'), '/dashboard');
  assert.strictEqual(guardWith('viewer'), true);
});

it('parseCsv handles quotes, CRLF and blank lines', () => {
  assert.deepStrictEqual(parseCsv('a,b\r\n1,"x,y"\r\n\r\n2,"say ""hi"""\n'), [['a', 'b'], ['1', 'x,y'], ['2', 'say "hi"']]);
  assert.deepStrictEqual(parseCsv('a,b'), [['a', 'b']]);
  assert.deepStrictEqual(parseCsv(''), []);
  assert.deepStrictEqual(parseCsv(toCsv(['h'], [['line\nbreak'], ['q"q']])), [['h'], ['line\nbreak'], ['q"q']]);
});

it('summarizePolicyCsv totals per status and skips unreadable rows', () => {
  const text = 'policy_no,status,coverage,premium\nP1,bound,1000.00,3.50\nP2,bound,500.00,1.75\nP3,cancelled,200.00,0.70\nP4,bound,abc,1.00\n';
  const r = summarizePolicyCsv(text);
  assert.strictEqual(r.rows.length, 4);
  assert.strictEqual(r.skipped, 1);
  assert.deepStrictEqual(r.totals, [
    { status: 'bound', policies: 2, coverageCents: 150000, premiumCents: 525 },
    { status: 'cancelled', policies: 1, coverageCents: 20000, premiumCents: 70 }
  ]);
  assert.deepStrictEqual(summarizePolicyCsv('').totals, []);
  assert.strictEqual(summarizePolicyCsv('a,b\n1,2\n').skipped, 1);
});

it('claim helpers: filter, remaining and payment checks', () => {
  const open = { status: 'open', reserveCents: 10000, paidCents: 4000 };
  assert.strictEqual(claimRemaining(open), 6000);
  assert.strictEqual(claimRemaining({ reserveCents: 100, paidCents: 500 }), 0);
  assert.strictEqual(checkClaimPayment(open, 6000), null);
  assert.strictEqual(checkClaimPayment(open, 6001), 'Payment exceeds the remaining reserve of 60.00');
  assert.strictEqual(checkClaimPayment(open, null), 'Enter a positive amount');
  assert.strictEqual(checkClaimPayment({ ...open, status: 'closed' }, 100), 'Claim is closed');
  const rows = [{ status: 'open' }, { status: 'closed' }, { status: 'open' }];
  assert.strictEqual(filterClaims(rows, 'all').length, 3);
  assert.strictEqual(filterClaims(rows, 'open').length, 2);
  assert.strictEqual(filterClaims(rows, 'closed').length, 1);
});

it('filterAudit narrows by outcome and action text', () => {
  const rows = [
    { action: 'login', outcome: 'ok' }, { action: 'job.expire', outcome: 'failed' },
    { action: 'policy.write', outcome: 'denied' }, { action: 'Job.invoice', outcome: 'ok' }
  ];
  assert.strictEqual(filterAudit(rows, { outcome: '', action: '' }).length, 4);
  assert.strictEqual(filterAudit(rows, { outcome: 'ok', action: '' }).length, 2);
  assert.strictEqual(filterAudit(rows, { outcome: '', action: ' JOB ' }).length, 2);
  assert.strictEqual(filterAudit(rows, { outcome: 'denied', action: 'job' }).length, 0);
});

const failed = results.filter(r => !r.ok);
results.forEach(r => console.log((r.ok ? 'ok   ' : 'FAIL ') + r.name + (r.err ? ' :: ' + r.err : '')));
console.log('\n' + (results.length - failed.length) + ' passed, ' + failed.length + ' failed');
process.exit(failed.length ? 1 : 0);
