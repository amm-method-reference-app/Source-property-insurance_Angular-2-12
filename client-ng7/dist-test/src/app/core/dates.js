"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Pure date helpers on ISO yyyy-mm-dd strings. All arithmetic is UTC so results do not depend on the local zone.
function todayIso(now) {
    if (now === void 0) { now = new Date(); }
    return now.toISOString().slice(0, 10);
}
exports.todayIso = todayIso;
function isIsoDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) {
        return false;
    }
    var d = new Date(value + 'T00:00:00Z');
    return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}
exports.isIsoDate = isIsoDate;
function addDays(iso, days) {
    var d = new Date(iso + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + days);
    return d.toISOString().slice(0, 10);
}
exports.addDays = addDays;
function daysBetween(fromIso, toIso) {
    return Math.round((Date.parse(toIso + 'T00:00:00Z') - Date.parse(fromIso + 'T00:00:00Z')) / 86400000);
}
exports.daysBetween = daysBetween;
function formatTimestamp(iso) {
    return iso ? iso.replace('T', ' ').slice(0, 16) : '';
}
exports.formatTimestamp = formatTimestamp;
