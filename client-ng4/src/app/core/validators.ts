import { AbstractControl, ValidationErrors } from '@angular/forms';
import { parseMoneyToCents } from './money';

// Angular 4 style validators: plain functions returning an error map or null.
export function moneyValidator(control: AbstractControl): ValidationErrors | null {
  const v = control.value;
  if (v === null || v === undefined || v === '') { return null; }
  const cents = parseMoneyToCents(String(v));
  return cents === null || cents <= 0 ? { money: true } : null;
}

export function yearValidator(control: AbstractControl): ValidationErrors | null {
  const n = Number(control.value);
  const max = new Date().getFullYear();
  return Number.isInteger(n) && n >= 1800 && n <= max ? null : { year: true };
}

export function dateValidator(control: AbstractControl): ValidationErrors | null {
  const v = String(control.value || '');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) { return { date: true }; }
  const d = new Date(v + 'T00:00:00Z');
  return isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== v ? { date: true } : null;
}

export function isValidDate(v: string): boolean {
  return dateValidator({ value: v } as AbstractControl) === null;
}
