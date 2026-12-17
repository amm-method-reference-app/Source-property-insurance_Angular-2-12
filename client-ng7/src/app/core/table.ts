// Client-side filter, sort and paging shared by every list screen.
export type SortDir = 'asc' | 'desc';
export interface Page<T> { items: T[]; page: number; pages: number; total: number; }

export function sortRows<T>(rows: T[], key: keyof T, dir: SortDir = 'asc'): T[] {
  const factor = dir === 'asc' ? 1 : -1;
  return rows.slice().sort((a, b) => {
    const x: any = a[key];
    const y: any = b[key];
    if (x === y) { return 0; }
    if (x === null || x === undefined) { return 1; } // empty values always sort last
    if (y === null || y === undefined) { return -1; }
    return (x < y ? -1 : 1) * factor;
  });
}

export function textFilter<T>(rows: T[], text: string, keys: (keyof T)[]): T[] {
  const needle = (text || '').trim().toLowerCase();
  if (!needle) { return rows; }
  return rows.filter(r => keys.some(k => String(r[k] === null || r[k] === undefined ? '' : r[k]).toLowerCase().indexOf(needle) >= 0));
}

export function paginate<T>(rows: T[], page: number, size: number): Page<T> {
  const pages = Math.max(1, Math.ceil(rows.length / size));
  const current = Math.min(Math.max(1, page), pages);
  return { items: rows.slice((current - 1) * size, current * size), page: current, pages, total: rows.length };
}

// Holds list state. view() is memoised so template bindings get a stable object between change-detection passes.
export class TableView<T> {
  rows: T[] = [];
  text = '';
  sortKey: keyof T | null = null;
  dir: SortDir = 'asc';
  page = 1;
  private predicate: ((r: T) => boolean) | null = null;
  private predicateTag = '';
  private version = 0;
  private lastSignature = '';
  private lastView: Page<T> = { items: [], page: 1, pages: 1, total: 0 };

  constructor(private keys: (keyof T)[], public size: number = 10) {}

  setRows(rows: T[]): void {
    this.rows = rows;
    this.version++;
    this.page = 1;
  }

  setFilter(tag: string, predicate: ((r: T) => boolean) | null): void {
    this.predicate = predicate;
    this.predicateTag = tag;
    this.page = 1;
  }

  sortBy(key: keyof T): void {
    if (this.sortKey === key) { this.dir = this.dir === 'asc' ? 'desc' : 'asc'; } else { this.sortKey = key; this.dir = 'asc'; }
    this.page = 1;
  }

  indicator(key: keyof T): string {
    return this.sortKey === key ? (this.dir === 'asc' ? ' (asc)' : ' (desc)') : '';
  }

  view(): Page<T> {
    const signature = [this.version, this.text, String(this.sortKey), this.dir, this.page, this.size, this.predicateTag].join('|');
    if (signature !== this.lastSignature) {
      let rows = this.predicate ? this.rows.filter(this.predicate) : this.rows;
      rows = textFilter(rows, this.text, this.keys);
      if (this.sortKey) { rows = sortRows(rows, this.sortKey, this.dir); }
      this.lastView = paginate(rows, this.page, this.size);
      this.page = this.lastView.page;
      this.lastSignature = signature;
    }
    return this.lastView;
  }
}
