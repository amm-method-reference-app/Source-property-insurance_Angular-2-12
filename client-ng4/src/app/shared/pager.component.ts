import { Component, EventEmitter, Input, Output } from '@angular/core';
import { pageCount } from '../core/helpers';

@Component({
  selector: 'app-pager',
  template: `
  <div class="pager" *ngIf="pages > 1">
    <button type="button" (click)="go(page - 1)" [disabled]="page === 0">Previous</button>
    <span>Page {{ page + 1 }} of {{ pages }}</span>
    <button type="button" (click)="go(page + 1)" [disabled]="page >= pages - 1">Next</button>
  </div>`
})
export class PagerComponent {
  @Input() page = 0;
  @Input() total = 0;
  @Input() size = 20;
  @Output() pageChange = new EventEmitter<number>();
  get pages(): number { return pageCount(this.total, this.size); }
  go(p: number): void { if (p >= 0 && p < this.pages) { this.pageChange.emit(p); } }
}
