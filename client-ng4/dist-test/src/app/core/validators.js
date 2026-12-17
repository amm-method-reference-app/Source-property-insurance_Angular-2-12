"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var money_1 = require("./money");
// Angular 4 style validators: plain functions returning an error map or null.
function moneyValidator(control) {
    var v = control.value;
    if (v === null || v === undefined || v === '') {
        return null;
    }
    var cents = money_1.parseMoneyToCents(String(v));
    return cents === null || cents <= 0 ? { money: true } : null;
}
exports.moneyValidator = moneyValidator;
function yearValidator(control) {
    var n = Number(control.value);
    var max = new Date().getFullYear();
    return Number.isInteger(n) && n >= 1800 && n <= max ? null : { year: true };
}
exports.yearValidator = yearValidator;
function dateValidator(control) {
    var v = String(control.value || '');
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) {
        return { date: true };
    }
    var d = new Date(v + 'T00:00:00Z');
    return isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v ? { date: true } : null;
}
exports.dateValidator = dateValidator;
function isValidDate(v) {
    return dateValidator({ value: v }) === null;
}
exports.isValidDate = isValidDate;
