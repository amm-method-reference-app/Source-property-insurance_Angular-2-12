"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Pure money helpers: no floating point arithmetic on currency.
function parseMoneyToCents(text) {
    var t = (text || '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(t)) {
        return null;
    }
    var parts = t.split('.');
    var frac = ((parts[1] || '') + '00').slice(0, 2);
    return Number(parts[0]) * 100 + Number(frac);
}
exports.parseMoneyToCents = parseMoneyToCents;
function formatCents(cents) {
    var negative = cents < 0;
    var abs = Math.abs(Math.round(cents));
    var whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    var frac = ('0' + (abs % 100)).slice(-2);
    return (negative ? '-' : '') + whole + '.' + frac;
}
exports.formatCents = formatCents;
