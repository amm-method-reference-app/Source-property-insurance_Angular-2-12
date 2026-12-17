import { Role, PolicyStatus, InvoiceRow, InvoiceStatus, TaskRow, JobRun, DocEntity } from './models';
import { parseMoneyToCents } from './money';

export interface MenuItem { path: string; label: string; roles?: Role[]; }

export const MENU: MenuItem[] = [
  { path: '/dashboard', label: 'Dashboard' },
  { path: '/customers', label: 'Customers' },
  { path: '/policies', label: 'Policies' },
  { path: '/claims', label: 'Claims' },
  { path: '/billing', label: 'Billing', roles: ['admin', 'agent'] },
  { path: '/tasks', label: 'Tasks' },
  { path: '/reports', label: 'Reports' },
  { path: '/jobs', label: 'Jobs', roles: ['admin'] },
  { path: '/users', label: 'Users', roles: ['admin'] },
  { path: '/audit', label: 'Audit', roles: ['admin'] },
  { path: '/account', label: 'Account' }
];

// Menu entries visible to a role (UI convenience; the API enforces permissions).
export function menuFor(role: Role | null): MenuItem[] {
  if (!role) { return []; }
  return MENU.filter(m => !m.roles || m.roles.indexOf(role) >= 0);
}

export interface PolicyActions { endorse: boolean; renew: boolean; reinstate: boolean; cancel: boolean; invoice: boolean; }

// Which servicing buttons make sense for a policy status and role.
export function policyActions(status: PolicyStatus, role: Role | null): PolicyActions {
  const writer = role === 'admin' || role === 'underwriter' || role === 'agent';
  return {
    endorse: writer && status === 'bound',
    renew: writer && status === 'bound',
    reinstate: role === 'underwriter' && status === 'cancelled',
    cancel: writer && status === 'bound',
    invoice: (role === 'admin' || role === 'agent') && status === 'bound'
  };
}

export function invoiceBalance(i: { amountCents: number; paidCents: number }): number {
  return Math.max(0, i.amountCents - i.paidCents);
}

export function invoiceLabel(status: InvoiceStatus, balance: number): string {
  if (status === 'paid') { return 'Paid'; }
  if (status === 'void') { return 'Void'; }
  return balance > 0 ? 'Open' : 'Settled';
}

export function totalOutstanding(rows: InvoiceRow[]): number {
  return rows.filter(r => r.status === 'open').reduce((sum, r) => sum + invoiceBalance(r), 0);
}

export type DueClass = 'done' | 'none' | 'overdue' | 'today' | 'soon' | 'later';

// Classifies a task by due date (ISO yyyy-mm-dd) against "today", with a 7 day "soon" window.
export function classifyDue(task: Pick<TaskRow, 'status' | 'dueDate'>, today: string): DueClass {
  if (task.status === 'done') { return 'done'; }
  if (!task.dueDate) { return 'none'; }
  if (task.dueDate < today) { return 'overdue'; }
  if (task.dueDate === today) { return 'today'; }
  const limit = new Date(today + 'T00:00:00Z');
  limit.setUTCDate(limit.getUTCDate() + 7);
  return task.dueDate <= limit.toISOString().slice(0, 10) ? 'soon' : 'later';
}

export function todayIso(now: Date = new Date()): string { return now.toISOString().slice(0, 10); }

export function countByDue(tasks: TaskRow[], today: string): { [k: string]: number } {
  const out: { [k: string]: number } = { overdue: 0, today: 0, soon: 0, later: 0, none: 0, done: 0 };
  tasks.forEach(t => { out[classifyDue(t, today)]++; });
  return out;
}

export const DOC_TITLE_MAX = 120;
export const DOC_CONTENT_MAX = 20000;

// Returns a problem description or null when the document may be submitted.
export function documentProblem(title: string, content: string): string | null {
  if (!title.trim()) { return 'Title is required'; }
  if (title.length > DOC_TITLE_MAX) { return 'Title is longer than ' + DOC_TITLE_MAX + ' characters'; }
  if (!content.trim()) { return 'Content is required'; }
  if (content.length > DOC_CONTENT_MAX) { return 'Content is longer than ' + DOC_CONTENT_MAX + ' characters'; }
  return null;
}

export function isDocEntity(v: string): v is DocEntity { return v === 'customer' || v === 'policy' || v === 'claim'; }

// Mirrors the server rule (8+ characters) and rejects the obvious: the username inside the password.
export function passwordProblems(pw: string, username = ''): string[] {
  const out: string[] = [];
  if (pw.length < 8) { out.push('at least 8 characters'); }
  if (username && pw.toLowerCase().indexOf(username.toLowerCase()) >= 0) { out.push('must not contain the username'); }
  return out;
}

export function jobSummary(runs: JobRun[]): { ok: number; failed: number; affected: number } {
  return runs.reduce((a, r) => ({
    ok: a.ok + (r.outcome === 'ok' ? 1 : 0),
    failed: a.failed + (r.outcome === 'failed' ? 1 : 0),
    affected: a.affected + (r.outcome === 'ok' ? r.affected : 0)
  }), { ok: 0, failed: 0, affected: 0 });
}

export function lastRunOf(runs: JobRun[], job: string): JobRun | null {
  return runs.filter(r => r.job === job).sort((a, b) => b.id - a.id)[0] || null;
}

// Parses an id route parameter; null when it is not a positive integer.
export function parseId(raw: string | null): number | null {
  return raw !== null && /^[1-9]\d*$/.test(raw) ? Number(raw) : null;
}

export function moneyOrNull(text: string): number | null { return parseMoneyToCents(text); }
