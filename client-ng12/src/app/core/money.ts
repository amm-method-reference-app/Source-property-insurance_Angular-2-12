// Pure money helpers: no floating point arithmetic on currency.
export function parseMoneyToCents(text: string): number | null {
  const t = (text || '').trim();
  if (!/^\d+(\.\d{1,2})?$/.test(t)) { return null; }
  const parts = t.split('.');
  const frac = ((parts[1] || '') + '00').slice(0, 2);
  return Number(parts[0]) * 100 + Number(frac);
}

export function formatCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const frac = ('0' + (abs % 100)).slice(-2);
  return (negative ? '-' : '') + whole + '.' + frac;
}
