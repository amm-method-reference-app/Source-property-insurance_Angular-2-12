import { InvoiceRow } from './models';
import { parseMoneyToCents, formatCents } from './money';

export interface InvoiceSummary { openCount: number; outstandingCents: number; overdueCents: number; paidCents: number; }
export interface PaymentCheck { ok: boolean; cents: number; error: string; }

export function balanceCents(inv: InvoiceRow): number {
  return inv.amountCents - inv.paidCents;
}

export function isOverdue(inv: InvoiceRow, today: string): boolean {
  return inv.status === 'open' && inv.dueDate < today;
}

export function summarize(rows: InvoiceRow[], today: string): InvoiceSummary {
  const s: InvoiceSummary = { openCount: 0, outstandingCents: 0, overdueCents: 0, paidCents: 0 };
  rows.forEach(r => {
    s.paidCents += r.paidCents;
    if (r.status !== 'open') { return; }
    s.openCount++;
    s.outstandingCents += balanceCents(r);
    if (isOverdue(r, today)) { s.overdueCents += balanceCents(r); }
  });
  return s;
}

// Client-side pre-check; the server repeats these rules.
export function validatePayment(inv: InvoiceRow, text: string): PaymentCheck {
  const cents = parseMoneyToCents(text);
  if (cents === null || cents <= 0) { return { ok: false, cents: 0, error: 'Enter a positive amount with at most 2 decimals' }; }
  if (inv.status !== 'open') { return { ok: false, cents, error: 'Invoice is ' + inv.status }; }
  if (cents > balanceCents(inv)) { return { ok: false, cents, error: 'Payment exceeds the balance of ' + formatCents(balanceCents(inv)) }; }
  return { ok: true, cents, error: '' };
}
