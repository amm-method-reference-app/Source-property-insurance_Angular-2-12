import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

// Previous/next control for lists paged with core/workflow paginate().
@Component({
  selector: 'app-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <div class="pager" *ngIf="pages > 1">
    <button type="button" [disabled]="page <= 1" (click)="go.emit(page - 1)">Previous</button>
    <span>Page {{ page }} of {{ pages }} ({{ total }} rows)</span>
    <button type="button" [disabled]="page >= pages" (click)="go.emit(page + 1)">Next</button>
  </div>`
})
export class PagerComponent {
  @Input() page = 1;
  @Input() pages = 1;
  @Input() total = 0;
  @Output() go = new EventEmitter<number>();
}
