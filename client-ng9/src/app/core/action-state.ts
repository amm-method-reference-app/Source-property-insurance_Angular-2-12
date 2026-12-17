import { Observable } from 'rxjs';

export type NoticeKind = 'ok' | 'error';

// Shared "one request at a time" state for pages: guards double submits and carries the notice text.
export class ActionState {
  busy = false;
  loading = false;
  message = '';
  kind: NoticeKind = 'ok';

  show(message: string, kind: NoticeKind): void { this.message = message; this.kind = kind; }

  // Runs a mutation unless one is already in flight. Returns false when the call was ignored.
  run<T>(source: Observable<T>, success: string | ((r: T) => string), after?: (r: T) => void): boolean {
    if (this.busy) { return false; }
    this.busy = true;
    this.message = '';
    source.subscribe(
      r => {
        this.busy = false;
        this.show(typeof success === 'function' ? success(r) : success, 'ok');
        if (after) { after(r); }
      },
      e => { this.busy = false; this.show(e.message, 'error'); });
    return true;
  }

  // Loads data for display; failures become the notice.
  load<T>(source: Observable<T>, into: (r: T) => void): void {
    this.loading = true;
    source.subscribe(
      r => { this.loading = false; into(r); },
      e => { this.loading = false; this.show(e.message, 'error'); });
  }
}
