import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-notice',
  template: `<div *ngIf="message" [class]="'notice ' + kind" role="alert">{{ message }}</div>`
})
export class NoticeComponent {
  @Input() message: string;
  @Input() kind: 'ok' | 'error' = 'error';
}
