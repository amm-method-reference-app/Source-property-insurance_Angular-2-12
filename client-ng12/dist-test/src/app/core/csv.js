"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseCsv = exports.toCsv = exports.csvEscape = void 0;
// RFC 4180 style escaping used by client-side export fallbacks.
function csvEscape(value) {
    const s = String(value === null || value === undefined ? '' : value);
    return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}
exports.csvEscape = csvEscape;
function toCsv(header, rows) {
    const lines = [header.map(csvEscape).join(',')];
    rows.forEach(r => lines.push(r.map(csvEscape).join(',')));
    return lines.join('\n') + '\n';
}
exports.toCsv = toCsv;
// Parses RFC 4180 text (quoted fields, doubled quotes, CRLF or LF). Blank lines are skipped.
function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = '';
    let quoted = false;
    const endRow = () => {
        row.push(field);
        field = '';
        if (row.length > 1 || row[0] !== '') {
            rows.push(row);
        }
        row = [];
    };
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (quoted) {
            if (ch === '"' && text[i + 1] === '"') {
                field += '"';
                i++;
            }
            else if (ch === '"') {
                quoted = false;
            }
            else {
                field += ch;
            }
        }
        else if (ch === '"') {
            quoted = true;
        }
        else if (ch === ',') {
            row.push(field);
            field = '';
        }
        else if (ch === '\n') {
            endRow();
        }
        else if (ch !== '\r') {
            field += ch;
        }
    }
    if (field !== '' || row.length > 0) {
        endRow();
    }
    return rows;
}
exports.parseCsv = parseCsv;
