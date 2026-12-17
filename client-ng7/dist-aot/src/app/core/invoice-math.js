import { parseMoneyToCents, formatCents } from './money';
export function balanceCents(inv) {
    return inv.amountCents - inv.paidCents;
}
export function isOverdue(inv, today) {
    return inv.status === 'open' && inv.dueDate < today;
}
export function summarize(rows, today) {
    var s = { openCount: 0, outstandingCents: 0, overdueCents: 0, paidCents: 0 };
    rows.forEach(function (r) {
        s.paidCents += r.paidCents;
        if (r.status !== 'open') {
            return;
        }
        s.openCount++;
        s.outstandingCents += balanceCents(r);
        if (isOverdue(r, today)) {
            s.overdueCents += balanceCents(r);
        }
    });
    return s;
}
// Client-side pre-check; the server repeats these rules.
export function validatePayment(inv, text) {
    var cents = parseMoneyToCents(text);
    if (cents === null || cents <= 0) {
        return { ok: false, cents: 0, error: 'Enter a positive amount with at most 2 decimals' };
    }
    if (inv.status !== 'open') {
        return { ok: false, cents: cents, error: 'Invoice is ' + inv.status };
    }
    if (cents > balanceCents(inv)) {
        return { ok: false, cents: cents, error: 'Payment exceeds the balance of ' + formatCents(balanceCents(inv)) };
    }
    return { ok: true, cents: cents, error: '' };
}
