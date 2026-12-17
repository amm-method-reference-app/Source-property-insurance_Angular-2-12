import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

@Component({
  selector: 'app-notice',
  template: `<div *ngIf="message" class="notice" [class.error]="kind === 'error'" [class.ok]="kind === 'ok'" role="alert">{{ message }}</div>`,
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class NoticeComponent {
  @Input() message = '';
  @Input() kind: 'ok' | 'error' = 'error';
}
