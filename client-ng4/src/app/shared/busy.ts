import { Observable } from 'rxjs/Observable';

// Wraps a request so a component shows a loading state and ignores repeat clicks.
// Angular 4 era: plain class, no decorators, used by composition in components.
export class BusyTracker {
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  run<T>(request: () => Observable<T>, onOk: (value: T) => void, okMessage?: (value: T) => string): boolean {
    if (this.busy) { return false; }
    this.busy = true;
    this.message = '';
    request().subscribe(
      v => {
        this.busy = false;
        if (okMessage) { this.ok(okMessage(v)); }
        onOk(v);
      },
      e => { this.busy = false; this.fail(e && e.message ? e.message : 'Request failed'); });
    return true;
  }

  ok(m: string): void { this.message = m; this.kind = 'ok'; }
  fail(m: string): void { this.message = m; this.kind = 'error'; }
}
