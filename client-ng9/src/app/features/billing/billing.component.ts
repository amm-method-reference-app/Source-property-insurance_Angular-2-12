import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { InvoiceRow } from '../../core/models';
import { invoiceBalance, invoiceLabel, totalOutstanding } from '../../core/helpers';
import { moneyValidator } from '../../core/validators';

@Component({
  selector: 'app-billing',
  template: `
  <h2>Billing</h2>
  <form [formGroup]="form" (ngSubmit)="create()">
    <label>Policy ID <input formControlName="policyId"></label>
    <button [disabled]="form.invalid || state.busy">Create invoice</button>
  </form>
  <label>Status <select [(ngModel)]="filter" (change)="load()">
    <option value="">All</option><option value="open">Open</option><option value="paid">Paid</option><option value="void">Void</option></select></label>
  <app-loading [active]="state.loading"></app-loading>
  <p *ngIf="!rows.length && !state.loading">No invoices.</p>
  <table *ngIf="rows.length"><tr><th>Invoice</th><th>Policy</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due</th><th>Status</th><th>Payment</th></tr>
    <tr *ngFor="let i of rows"><td>{{ i.id }}</td><td>{{ i.policyNo }}</td><td>{{ i.amountCents | cents }}</td><td>{{ i.paidCents | cents }}</td>
      <td>{{ balance(i) | cents }}</td><td>{{ i.dueDate }}</td><td>{{ label(i) }}</td>
      <td><span *ngIf="i.status === 'open'"><input #amt size="8" placeholder="0.00">
        <button (click)="pay(i, amt.value); amt.value=''" [disabled]="state.busy">Pay</button></span></td></tr></table>
  <p>Outstanding on this list: <b>{{ outstanding | cents }}</b></p>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class BillingComponent implements OnInit {
  state = new ActionState();
  form: FormGroup;
  rows: InvoiceRow[] = [];
  filter = '';
  constructor(fb: FormBuilder, private api: ApiService) {
    this.form = fb.group({ policyId: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]] });
  }
  get outstanding(): number { return totalOutstanding(this.rows); }
  balance(i: InvoiceRow): number { return invoiceBalance(i); }
  label(i: InvoiceRow): string { return invoiceLabel(i.status, invoiceBalance(i)); }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.invoices(this.filter), r => this.rows = r); }

  create(): void {
    this.state.run(this.api.createInvoice(Number(this.form.value.policyId)), r => 'Invoice ' + r.invoiceId + ' created',
      () => { this.form.reset(); this.load(); });
  }

  pay(i: InvoiceRow, amount: string): void {
    if (moneyValidator({ value: amount } as any)) { this.state.show('Enter a valid amount such as 25.00', 'error'); return; }
    this.state.run(this.api.payInvoice(i.id, amount), r => 'Paid. Balance ' + (r.balanceCents / 100).toFixed(2), () => this.load());
  }
}
