import { Component, Input } from '@angular/core';
import { ViewState } from '../core/view-state';

// Shows the loading indicator plus the error and success messages of a ViewState.
@Component({
  selector: 'app-state',
  template: `
  <p *ngIf="state.loading" class="loading" role="status">Loading...</p>
  <app-notice [message]="state.error" kind="error"></app-notice>
  <app-notice [message]="state.ok" kind="ok"></app-notice>`
})
export class StateViewComponent {
  @Input() state: ViewState;
}
