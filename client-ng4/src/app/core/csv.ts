// RFC 4180 style escaping used by client-side export fallbacks.
export function csvEscape(value: any): string {
  const s = String(value === null || value === undefined ? '' : value);
  return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

export function toCsv(header: string[], rows: any[][]): string {
  const lines = [header.map(csvEscape).join(',')];
  rows.forEach(r => lines.push(r.map(csvEscape).join(',')));
  return lines.join('\n') + '\n';
}
