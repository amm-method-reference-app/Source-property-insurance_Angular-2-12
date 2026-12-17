import { Pipe, PipeTransform } from '@angular/core';
import { formatCents } from '../core/money';
import { formatDateTime, statusClass } from '../core/helpers';

@Pipe({ name: 'money' })
export class MoneyPipe implements PipeTransform {
  transform(cents: number): string { return cents === null || cents === undefined ? '' : formatCents(cents); }
}

@Pipe({ name: 'statusClass' })
export class StatusClassPipe implements PipeTransform {
  transform(status: string): string { return 'status ' + statusClass(status); }
}

@Pipe({ name: 'dateTime' })
export class DateTimePipe implements PipeTransform {
  transform(iso: string): string { return formatDateTime(iso); }
}
