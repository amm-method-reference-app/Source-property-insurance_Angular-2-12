import { Pipe, PipeTransform } from '@angular/core';
import { formatCents } from '../core/money';

@Pipe({ name: 'cents' })
export class CentsPipe implements PipeTransform {
  transform(value: number | null | undefined): string { return value === null || value === undefined ? '' : formatCents(value); }
}
