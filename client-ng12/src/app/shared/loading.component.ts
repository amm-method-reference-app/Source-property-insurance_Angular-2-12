import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

// Shows a spinner text while loading, or an error with a retry button when a fetch failed.
@Component({
  selector: 'app-load-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <p *ngIf="loading" class="loading" role="status">Loading...</p>
  <div *ngIf="!loading && error" class="notice error" role="alert">
    {{ error }} <button type="button" (click)="retry.emit()">Retry</button>
  </div>`
})
export class LoadStateComponent {
  @Input() loading = false;
  @Input() error = '';
  @Output() retry = new EventEmitter<void>();
}
