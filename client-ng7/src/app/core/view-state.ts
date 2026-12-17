import { Observable } from 'rxjs';

export function messageOf(e: any): string {
  return e && e.message ? String(e.message) : 'Unexpected error';
}

// Loading, busy and message state for one screen. submit() refuses a second call while one is in flight,
// which is the duplicate-submission guard used by every mutating control.
export class ViewState {
  loading = false;
  busy = false;
  error = '';
  ok = '';

  load<T>(source: Observable<T>, onData: (data: T) => void): void {
    this.loading = true;
    this.error = '';
    source.subscribe(
      data => { this.loading = false; onData(data); },
      e => { this.loading = false; this.error = messageOf(e); });
  }

  submit<T>(source: Observable<T>, okMessage: string | ((r: T) => string), onDone?: (r: T) => void): boolean {
    if (this.busy) { return false; }
    this.busy = true;
    this.error = '';
    this.ok = '';
    source.subscribe(
      r => {
        this.busy = false;
        this.ok = typeof okMessage === 'function' ? okMessage(r) : okMessage;
        if (onDone) { onDone(r); }
      },
      e => { this.busy = false; this.error = messageOf(e); });
    return true;
  }

  fail(message: string): void {
    this.error = message;
    this.ok = '';
  }
}
