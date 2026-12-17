import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-loading',
  template: `<p *ngIf="active" class="loading" aria-live="polite">{{ text }}</p>`
})
export class LoadingComponent {
  @Input() active = false;
  @Input() text = 'Loading...';
}
