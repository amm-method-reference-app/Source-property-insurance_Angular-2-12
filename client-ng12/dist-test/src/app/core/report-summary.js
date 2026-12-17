"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.summarizePolicyCsv = void 0;
const csv_1 = require("./csv");
const money_1 = require("./money");
// Turns the server's policies.csv into a table plus per-status totals. Rows whose money
// columns do not parse are counted in `skipped` instead of silently adding zero.
function summarizePolicyCsv(text) {
    const parsed = csv_1.parseCsv(text);
    const header = parsed.length > 0 ? parsed[0] : [];
    const col = (name) => header.indexOf(name);
    const iStatus = col('status');
    const iCoverage = col('coverage');
    const iPremium = col('premium');
    const rows = parsed.slice(1);
    const totals = new Map();
    let skipped = 0;
    for (const r of rows) {
        const coverage = money_1.parseMoneyToCents(r[iCoverage]);
        const premium = money_1.parseMoneyToCents(r[iPremium]);
        if (iStatus < 0 || coverage === null || premium === null) {
            skipped++;
            continue;
        }
        const t = totals.get(r[iStatus]) || { status: r[iStatus], policies: 0, coverageCents: 0, premiumCents: 0 };
        t.policies++;
        t.coverageCents += coverage;
        t.premiumCents += premium;
        totals.set(r[iStatus], t);
    }
    return { header, rows, totals: Array.from(totals.values()).sort((a, b) => a.status.localeCompare(b.status)), skipped };
}
exports.summarizePolicyCsv = summarizePolicyCsv;
