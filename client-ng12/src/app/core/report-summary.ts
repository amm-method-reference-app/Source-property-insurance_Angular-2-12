import { parseCsv } from './csv';
import { parseMoneyToCents } from './money';

export interface StatusTotal { status: string; policies: number; coverageCents: number; premiumCents: number; }
export interface PolicyReport { header: string[]; rows: string[][]; totals: StatusTotal[]; skipped: number; }

// Turns the server's policies.csv into a table plus per-status totals. Rows whose money
// columns do not parse are counted in `skipped` instead of silently adding zero.
export function summarizePolicyCsv(text: string): PolicyReport {
  const parsed = parseCsv(text);
  const header = parsed.length > 0 ? parsed[0] : [];
  const col = (name: string): number => header.indexOf(name);
  const iStatus = col('status');
  const iCoverage = col('coverage');
  const iPremium = col('premium');
  const rows = parsed.slice(1);
  const totals = new Map<string, StatusTotal>();
  let skipped = 0;
  for (const r of rows) {
    const coverage = parseMoneyToCents(r[iCoverage]);
    const premium = parseMoneyToCents(r[iPremium]);
    if (iStatus < 0 || coverage === null || premium === null) { skipped++; continue; }
    const t = totals.get(r[iStatus]) || { status: r[iStatus], policies: 0, coverageCents: 0, premiumCents: 0 };
    t.policies++;
    t.coverageCents += coverage;
    t.premiumCents += premium;
    totals.set(r[iStatus], t);
  }
  return { header, rows, totals: Array.from(totals.values()).sort((a, b) => a.status.localeCompare(b.status)), skipped };
}
