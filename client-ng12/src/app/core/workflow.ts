import { DashboardData, InvoiceRow, JobRun, PolicyStatus, Role, TaskRow } from './models';
import { hasPermission } from './permissions';
import { formatCents } from './money';

// Pure rules that decide which actions a screen offers. They mirror the server's checks so
// users are not shown buttons that will always be refused; the server still decides.

export type PolicyAction = 'endorse' | 'renew' | 'reinstate' | 'cancel' | 'approve' | 'decline' | 'invoice';

export function daysBetween(fromIso: string, toIso: string): number {
  const a = Date.parse(fromIso.slice(0, 10) + 'T00:00:00Z');
  const b = Date.parse(toIso.slice(0, 10) + 'T00:00:00Z');
  return Math.round((b - a) / 86400000);
}

export function policyActions(status: PolicyStatus, role: Role, expiryDate: string, todayIso: string): PolicyAction[] {
  const out: PolicyAction[] = [];
  const write = hasPermission(role, 'policy.write');
  if (status === 'bound' && write) {
    out.push('endorse');
    if (daysBetween(todayIso, expiryDate) <= 60) { out.push('renew'); }
    out.push('cancel');
  }
  if (status === 'bound' && hasPermission(role, 'billing.write')) { out.push('invoice'); }
  if (status === 'referred' && hasPermission(role, 'policy.refer')) { out.push('approve', 'decline'); }
  if (status === 'cancelled' && hasPermission(role, 'policy.refer') && expiryDate >= todayIso) { out.push('reinstate'); }
  return out;
}

export function invoiceBalance(inv: { amountCents: number; paidCents: number }): number {
  return Math.max(0, inv.amountCents - inv.paidCents);
}

// Returns an error message, or null when a payment of `cents` may be sent.
export function checkPayment(inv: { amountCents: number; paidCents: number; status: string }, cents: number | null): string | null {
  if (inv.status !== 'open') { return 'Invoice is ' + inv.status; }
  if (cents === null || cents <= 0) { return 'Enter a positive amount'; }
  if (cents > invoiceBalance(inv)) { return 'Payment exceeds the balance of ' + formatCents(invoiceBalance(inv)); }
  return null;
}

export function totalOutstanding(rows: InvoiceRow[]): number {
  return rows.filter(r => r.status === 'open').reduce((sum, r) => sum + invoiceBalance(r), 0);
}

export function isOverdue(task: TaskRow, todayIso: string): boolean {
  return task.status === 'open' && !!task.dueDate && task.dueDate < todayIso;
}

export function sortTasks(rows: TaskRow[]): TaskRow[] {
  // Open first, then by due date (undated last), then id.
  return [...rows].sort((a, b) => {
    if (a.status !== b.status) { return a.status === 'open' ? -1 : 1; }
    const ad = a.dueDate || '9999-12-31';
    const bd = b.dueDate || '9999-12-31';
    return ad === bd ? a.id - b.id : (ad < bd ? -1 : 1);
  });
}

export function canCompleteTask(task: TaskRow, username: string, role: Role): boolean {
  return task.status === 'open' && hasPermission(role, 'task.write') && (task.assignee === username || role === 'admin');
}

export interface JobSummary { job: string; runs: number; failures: number; lastRun: string | null; lastAffected: number; }

export function summarizeJobs(jobs: string[], runs: JobRun[]): JobSummary[] {
  return jobs.map(job => {
    const mine = runs.filter(r => r.job === job);
    const latest = mine.reduce<JobRun | null>((best, r) => (best === null || r.startedAt > best.startedAt ? r : best), null);
    return {
      job,
      runs: mine.length,
      failures: mine.filter(r => r.outcome !== 'ok').length,
      lastRun: latest ? latest.startedAt : null,
      lastAffected: latest ? latest.affected : 0
    };
  });
}

// Mirrors the server minimum and adds client-side checks that catch obvious mistakes early.
export function passwordProblems(next: string, confirm: string, old = ''): string[] {
  const out: string[] = [];
  if (next.length < 8) { out.push('At least 8 characters'); }
  if (!/[A-Za-z]/.test(next) || !/\d/.test(next)) { out.push('Use letters and digits'); }
  if (old && next === old) { out.push('Must differ from the current password'); }
  if (next !== confirm) { out.push('Confirmation does not match'); }
  return out;
}

export interface Tile { label: string; value: string; link: string; }

export function dashboardTiles(d: DashboardData): Tile[] {
  return [
    { label: 'Customers', value: String(d.customers), link: '/customers' },
    { label: 'Bound policies', value: String(d.boundPolicies), link: '/policies' },
    { label: 'Referred policies', value: String(d.referredPolicies), link: '/policies' },
    { label: 'Open claims', value: String(d.openClaims), link: '/claims' },
    { label: 'Outstanding premium', value: formatCents(d.outstandingCents), link: '/billing' },
    { label: 'Open tasks', value: String(d.openTasks), link: '/tasks' }
  ];
}

// Document text is shown verbatim through interpolation (never innerHTML). This only
// normalises line endings and strips control characters other than tab and newline.
export function cleanDocumentText(text: string): string {
  return text.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '');
}

export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export interface Page<T> { items: T[]; page: number; pages: number; total: number; }

// Client-side paging of an already-fetched list; page is clamped into range.
export function paginate<T>(rows: T[], page: number, size: number): Page<T> {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const p = Math.min(Math.max(1, Math.floor(page) || 1), pages);
  return { items: rows.slice((p - 1) * size, p * size), page: p, pages, total: rows.length };
}

// Route to the detail screen for a linked record, when the client has one.
export function entityLink(entity: string | null, entityId: string | number | null): string[] | null {
  if (!entity || entityId === null || entityId === '') { return null; }
  if (entity === 'policy') { return ['/policies', String(entityId)]; }
  if (entity === 'customer') { return ['/customers', String(entityId)]; }
  return null;
}

export type ClaimFilter = 'all' | 'open' | 'closed';

export function filterClaims<T extends { status: string }>(rows: T[], f: ClaimFilter): T[] {
  return f === 'all' ? rows : rows.filter(r => r.status === f);
}

// Remaining reserve on a claim; payments may not exceed it.
export function claimRemaining(c: { reserveCents: number; paidCents: number }): number {
  return Math.max(0, c.reserveCents - c.paidCents);
}

export function checkClaimPayment(c: { reserveCents: number; paidCents: number; status: string }, cents: number | null): string | null {
  if (c.status !== 'open') { return 'Claim is ' + c.status; }
  if (cents === null || cents <= 0) { return 'Enter a positive amount'; }
  if (cents > claimRemaining(c)) { return 'Payment exceeds the remaining reserve of ' + formatCents(claimRemaining(c)); }
  return null;
}

export interface AuditQuery { outcome: string; action: string; }

export function filterAudit<T extends { outcome: string; action: string }>(rows: T[], q: AuditQuery): T[] {
  const action = q.action.trim().toLowerCase();
  return rows.filter(r => (!q.outcome || r.outcome === q.outcome) && (!action || r.action.toLowerCase().includes(action)));
}
