import { ChangeDetectorRef } from '@angular/core';
import { Observable } from 'rxjs';

// Shared plumbing for OnPush screens: notice state, a busy flag that blocks duplicate
// submits, and a loading/error state for the initial fetch.
export abstract class BaseView {
  busy = false;
  loading = false;
  loadError = '';
  message = '';
  kind: 'ok' | 'error' = 'ok';

  protected constructor(protected cdr: ChangeDetectorRef) {}

  protected show(message: string, kind: 'ok' | 'error'): void {
    this.message = message;
    this.kind = kind;
    this.cdr.markForCheck();
  }

  // Initial or refresh fetch: drives the loading and error components.
  protected fetch<T>(source: Observable<T>, apply: (value: T) => void): void {
    this.loading = true;
    this.loadError = '';
    source.subscribe({
      next: v => { apply(v); },
      error: (e: Error) => { this.loading = false; this.loadError = e.message; this.cdr.markForCheck(); },
      complete: () => { this.loading = false; this.cdr.markForCheck(); }
    });
  }

  // User action: ignored while another action is running.
  protected act<T>(source: Observable<T>, onOk: (value: T) => void): void {
    if (this.busy) { return; }
    this.busy = true;
    this.message = '';
    source.subscribe({
      next: v => { onOk(v); this.cdr.markForCheck(); },
      error: (e: Error) => { this.busy = false; this.show(e.message, 'error'); },
      complete: () => { this.busy = false; this.cdr.markForCheck(); }
    });
  }
}
