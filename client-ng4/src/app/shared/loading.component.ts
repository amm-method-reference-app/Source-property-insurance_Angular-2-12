import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading',
  template: `<span *ngIf="active" class="loading" aria-live="polite">{{ label }}</span>`
})
export class LoadingComponent {
  @Input() active = false;
  @Input() label = 'Loading...';
}
