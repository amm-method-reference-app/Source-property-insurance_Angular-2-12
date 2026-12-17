// Pure helpers shared by components. No Angular imports so they are testable under plain Node.
import { InvoiceRow, MenuItem, Role, TaskRow } from './models';

export function invoiceBalance(i: { amountCents: number; paidCents: number }): number {
  return i.amountCents - i.paidCents;
}

export function isOverdue(i: { dueDate: string; status: string }, todayIso: string): boolean {
  return i.status === 'open' && i.dueDate < todayIso;
}

export function totalOutstanding(rows: InvoiceRow[]): number {
  return rows.filter(r => r.status === 'open').reduce((sum, r) => sum + invoiceBalance(r), 0);
}

export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function daysUntil(dateIso: string, from: Date = new Date()): number {
  const target = new Date(dateIso + 'T00:00:00Z').getTime();
  const start = new Date(todayIso(from) + 'T00:00:00Z').getTime();
  return Math.round((target - start) / 86400000);
}

export function renewalOpen(expiryIso: string, from: Date = new Date()): boolean {
  return daysUntil(expiryIso, from) <= 60;
}

export function statusClass(status: string): string {
  switch (status) {
    case 'bound': case 'paid': case 'done': case 'ok': return 'good';
    case 'referred': case 'open': return 'warn';
    case 'cancelled': case 'void': case 'failed': return 'bad';
    default: return 'neutral';
  }
}

export function pluralize(n: number, one: string, many?: string): string {
  return n + ' ' + (n === 1 ? one : (many || one + 's'));
}

export function formatDateTime(iso: string): string {
  return iso ? iso.replace('T', ' ').slice(0, 19) : '';
}

export function sortTasks(rows: TaskRow[]): TaskRow[] {
  // Open first, then by due date (undated last), then id.
  return rows.slice().sort((a, b) => {
    if (a.status !== b.status) { return a.status === 'open' ? -1 : 1; }
    const da = a.dueDate || '9999-99-99';
    const db = b.dueDate || '9999-99-99';
    return da < db ? -1 : da > db ? 1 : a.id - b.id;
  });
}

export function visibleMenu(items: MenuItem[], role: Role | null): MenuItem[] {
  return items.filter(i => !i.roles || (role !== null && i.roles.indexOf(role) >= 0));
}

export function passwordProblem(pw: string, confirm: string): string | null {
  if (!pw || pw.length < 8) { return 'Password must be at least 8 characters.'; }
  if (pw !== confirm) { return 'The two passwords do not match.'; }
  if (!/[A-Za-z]/.test(pw) || !/\d/.test(pw)) { return 'Use letters and at least one digit.'; }
  return null;
}

export function paginate<T>(rows: T[], page: number, size: number): T[] {
  const start = Math.max(page, 0) * size;
  return rows.slice(start, start + size);
}

export function pageCount(total: number, size: number): number {
  return Math.max(Math.ceil(total / size), 1);
}

export function safeText(value: string | null | undefined, max: number = 20000): string {
  // Documents are rendered with interpolation only; this trims control characters and caps length.
  const s = String(value === null || value === undefined ? '' : value).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '');
  return s.length > max ? s.slice(0, max) : s;
}

export function jobLabel(name: string): string {
  const labels: { [k: string]: string } = {
    expire: 'Expire lapsed policies',
    invoice: 'Invoice bound policies',
    closeclaims: 'Close fully paid claims',
    renewalreminders: 'Create renewal reminder tasks'
  };
  return labels[name] || name;
}

export const MENU: MenuItem[] = [
  { label: 'Dashboard', path: '/dashboard' },
  { label: 'Customers', path: '/customers' },
  { label: 'Policies', path: '/policies' },
  { label: 'Claims', path: '/claims' },
  { label: 'Billing', path: '/billing', roles: ['admin', 'agent', 'underwriter', 'adjuster'] },
  { label: 'Tasks', path: '/tasks' },
  { label: 'Documents', path: '/documents' },
  { label: 'Reports', path: '/reports' },
  { label: 'Jobs', path: '/jobs', roles: ['admin'] },
  { label: 'Users', path: '/users', roles: ['admin'] },
  { label: 'Audit', path: '/audit', roles: ['admin'] }
];

export type SortDir = 'asc' | 'desc';

// Stable sort by a key; numbers compare numerically, everything else as case-insensitive text.
export function sortBy<T>(rows: T[], key: keyof T, dir: SortDir = 'asc'): T[] {
  const sign = dir === 'asc' ? 1 : -1;
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      const x: any = a.row[key];
      const y: any = b.row[key];
      let c = 0;
      if (typeof x === 'number' && typeof y === 'number') { c = x - y; }
      else { c = String(x === null || x === undefined ? '' : x).toLowerCase().localeCompare(String(y === null || y === undefined ? '' : y).toLowerCase()); }
      return c !== 0 ? c * sign : a.index - b.index;
    })
    .map(p => p.row);
}

export function nextDir(current: string, clicked: string, dir: SortDir): SortDir {
  return current === clicked && dir === 'asc' ? 'desc' : 'asc';
}

export function matchesText(haystack: string[], needle: string): boolean {
  const n = needle.trim().toLowerCase();
  return !n || haystack.some(h => String(h === null || h === undefined ? '' : h).toLowerCase().indexOf(n) >= 0);
}

export interface Tally { label: string; count: number; cents: number; }

// Groups rows by a label and sums a cents value. Output is sorted by label for stable display.
export function tally<T>(rows: T[], label: (r: T) => string, cents: (r: T) => number): Tally[] {
  const map: { [k: string]: Tally } = {};
  rows.forEach(r => {
    const k = label(r);
    const t = map[k] || (map[k] = { label: k, count: 0, cents: 0 });
    t.count += 1;
    t.cents += cents(r);
  });
  return Object.keys(map).sort().map(k => map[k]);
}

// Paid out as a share of premium, in percent with one decimal. Zero premium yields 0, never NaN.
export function lossRatio(paidCents: number, premiumCents: number): number {
  return premiumCents > 0 ? Math.round((paidCents / premiumCents) * 1000) / 10 : 0;
}

export function auditCsvRows(rows: { at: string; username: string; action: string; entity: string; entity_id: string; outcome: string }[]): string[][] {
  return rows.map(r => [r.at, r.username, r.action, r.entity + ' ' + r.entity_id, r.outcome]);
}

export function idleState(lastActivity: number, now: number, limitMs: number, warnMs: number): 'active' | 'warn' | 'expired' {
  const idle = now - lastActivity;
  return idle >= limitMs ? 'expired' : idle >= limitMs - warnMs ? 'warn' : 'active';
}
