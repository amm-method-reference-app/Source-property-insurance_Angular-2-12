"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatCents = exports.parseMoneyToCents = void 0;
// Pure money helpers: no floating point arithmetic on currency.
function parseMoneyToCents(text) {
    const t = (text || '').trim();
    if (!/^\d+(\.\d{1,2})?$/.test(t)) {
        return null;
    }
    const parts = t.split('.');
    const frac = ((parts[1] || '') + '00').slice(0, 2);
    return Number(parts[0]) * 100 + Number(frac);
}
exports.parseMoneyToCents = parseMoneyToCents;
function formatCents(cents) {
    const negative = cents < 0;
    const abs = Math.abs(Math.round(cents));
    const whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    const frac = ('0' + (abs % 100)).slice(-2);
    return (negative ? '-' : '') + whole + '.' + frac;
}
exports.formatCents = formatCents;
