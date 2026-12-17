"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// RFC 4180 style escaping used by client-side export fallbacks.
function csvEscape(value) {
    var s = String(value === null || value === undefined ? '' : value);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
exports.csvEscape = csvEscape;
function toCsv(header, rows) {
    var lines = [header.map(csvEscape).join(',')];
    rows.forEach(function (r) { return lines.push(r.map(csvEscape).join(',')); });
    return lines.join('\n') + '\n';
}
exports.toCsv = toCsv;
