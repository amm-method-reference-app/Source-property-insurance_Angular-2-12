"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var money_1 = require("./money");
function balanceCents(inv) {
    return inv.amountCents - inv.paidCents;
}
exports.balanceCents = balanceCents;
function isOverdue(inv, today) {
    return inv.status === 'open' && inv.dueDate < today;
}
exports.isOverdue = isOverdue;
function summarize(rows, today) {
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
exports.summarize = summarize;
// Client-side pre-check; the server repeats these rules.
function validatePayment(inv, text) {
    var cents = money_1.parseMoneyToCents(text);
    if (cents === null || cents <= 0) {
        return { ok: false, cents: 0, error: 'Enter a positive amount with at most 2 decimals' };
    }
    if (inv.status !== 'open') {
        return { ok: false, cents: cents, error: 'Invoice is ' + inv.status };
    }
    if (cents > balanceCents(inv)) {
        return { ok: false, cents: cents, error: 'Payment exceeds the balance of ' + money_1.formatCents(balanceCents(inv)) };
    }
    return { ok: true, cents: cents, error: '' };
}
exports.validatePayment = validatePayment;
