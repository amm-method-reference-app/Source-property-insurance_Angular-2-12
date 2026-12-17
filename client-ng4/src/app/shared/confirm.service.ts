import { Injectable } from '@angular/core';

export interface ConfirmRequest { message: string; confirmLabel: string; onYes: () => void; }

// In-page confirmation (replaces window.confirm so it can be styled and tested).
@Injectable()
export class ConfirmService {
  current: ConfirmRequest | null = null;

  ask(message: string, onYes: () => void, confirmLabel: string = 'Confirm'): void {
    this.current = { message, confirmLabel, onYes };
  }

  accept(): void {
    const c = this.current;
    this.current = null;
    if (c) { c.onYes(); }
  }

  cancel(): void { this.current = null; }
}
