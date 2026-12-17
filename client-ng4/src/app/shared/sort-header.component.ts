import { Component, EventEmitter, Input, Output } from '@angular/core';
import { SortDir } from '../core/helpers';

// A table header cell that toggles sorting for its column.
@Component({
  selector: 'th[app-sort]',
  template: `<a href="#" (click)="$event.preventDefault(); sort.emit(key)">{{ label }}<span *ngIf="active === key">{{ dir === 'asc' ? ' ▲' : ' ▼' }}</span></a>`
})
export class SortHeaderComponent {
  @Input() key = '';
  @Input() label = '';
  @Input() active = '';
  @Input() dir: SortDir = 'asc';
  @Output() sort = new EventEmitter<string>();
}
