import { Component, Input } from '@angular/core';
import { TableView } from '../core/table';

@Component({
  selector: 'app-pager',
  template: `
  <p class="pager" *ngIf="table.view() as v">
    <button type="button" (click)="table.page = v.page - 1" [disabled]="v.page <= 1">Previous</button>
    Page {{ v.page }} of {{ v.pages }} ({{ v.total }} rows)
    <button type="button" (click)="table.page = v.page + 1" [disabled]="v.page >= v.pages">Next</button>
  </p>`
})
export class PagerComponent {
  @Input() table: TableView<any>;
}
