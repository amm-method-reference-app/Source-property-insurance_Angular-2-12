import { Component } from '@angular/core';
import { ConfirmService } from './confirm.service';
import { IdleService } from '../core/idle.service';

// Hosts the confirmation dialog and the idle-timeout warning, both modal-style banners.
@Component({
  selector: 'app-overlays',
  template: `
  <div class="dialog" *ngIf="confirm.current" role="alertdialog">
    <p>{{ confirm.current.message }}</p>
    <button type="button" (click)="confirm.accept()">{{ confirm.current.confirmLabel }}</button>
    <button type="button" (click)="confirm.cancel()">Cancel</button>
  </div>
  <div class="dialog idle" *ngIf="idle.warning" role="alert">
    <p>You will be signed out soon because of inactivity.</p>
    <button type="button" (click)="idle.stayActive()">Stay signed in</button>
  </div>`
})
export class OverlaysComponent {
  constructor(public confirm: ConfirmService, public idle: IdleService) {}
}
