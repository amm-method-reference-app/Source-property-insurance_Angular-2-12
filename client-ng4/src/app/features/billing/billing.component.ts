import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { InvoiceRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { invoiceBalance, isOverdue, paginate, todayIso, totalOutstanding } from '../../core/helpers';
import { parseMoneyToCents, formatCents } from '../../core/money';

@Component({
  selector: 'app-billing',
  template: `
  <h2>Billing</h2>
  <form *ngIf="canBill" (ngSubmit)="create()" class="inline">
    <label>Invoice policy ID <input name="policyId" [(ngModel)]="policyId" size="6"></label>
    <button [disabled]="state.busy || !policyIdValid">Create invoice</button>
  </form>
  <label>Status <select [(ngModel)]="filter" (change)="load()" name="filter">
    <option value="">All</option><option value="open">Open</option><option value="paid">Paid</option><option value="void">Void</option></select></label>
  <app-loading [active]="state.busy"></app-loading>
  <p>{{ rows.length }} invoices, outstanding {{ outstanding | money }}</p>
  <p *ngIf="!rows.length && !state.busy">No invoices.</p>
  <table *ngIf="rows.length">
    <tr><th>ID</th><th>Policy</th><th>Due</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Status</th><th *ngIf="canBill">Receive</th></tr>
    <tr *ngFor="let i of pageRows" [class.overdue]="overdue(i)">
      <td>{{ i.id }}</td><td>{{ i.policyNo }}</td><td>{{ i.dueDate }}<span *ngIf="overdue(i)"> (overdue)</span></td>
      <td>{{ i.amountCents | money }}</td><td>{{ i.paidCents | money }}</td><td>{{ balance(i) | money }}</td>
      <td [class]="i.status | statusClass">{{ i.status }}</td>
      <td *ngIf="canBill"><span *ngIf="i.status === 'open'">
        <input #amt size="9" [placeholder]="money(balance(i))">
        <button type="button" (click)="pay(i, amt.value || money(balance(i)).replace(',', ''))" [disabled]="state.busy">Pay</button></span></td>
    </tr>
  </table>
  <app-pager [page]="page" [total]="rows.length" [size]="pageSize" (pageChange)="page = $event"></app-pager>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class BillingComponent implements OnInit {
  rows: InvoiceRow[] = [];
  filter = 'open';
  policyId = '';
  page = 0;
  readonly pageSize = 20;
  state = new BusyTracker();
  private today = todayIso();

  constructor(private api: ApiService, private session: SessionService) {}

  get canBill(): boolean { return this.session.can('admin', 'agent'); }
  get outstanding(): number { return totalOutstanding(this.rows); }
  get pageRows(): InvoiceRow[] { return paginate(this.rows, this.page, this.pageSize); }
  get policyIdValid(): boolean { return /^\d+$/.test(this.policyId); }
  balance(i: InvoiceRow): number { return invoiceBalance(i); }
  overdue(i: InvoiceRow): boolean { return isOverdue(i, this.today); }
  money(c: number): string { return formatCents(c); }

  ngOnInit(): void { this.load(); }

  load(): void { this.page = 0; this.state.run(() => this.api.invoices(this.filter), r => { this.rows = r; }); }

  create(): void {
    this.state.run(() => this.api.createInvoice(Number(this.policyId)), r => { this.policyId = ''; this.reload('Invoice ' + r.invoiceId + ' created'); });
  }

  pay(i: InvoiceRow, amount: string): void {
    const cents = parseMoneyToCents(amount.replace(/,/g, ''));
    if (cents === null || cents <= 0) { this.state.fail('Enter a positive amount with at most 2 decimals.'); return; }
    if (cents > this.balance(i)) { this.state.fail('Amount is more than the balance.'); return; }
    this.state.run(() => this.api.payInvoice(i.id, amount.replace(/,/g, '')),
      r => this.reload('Receipt recorded, balance ' + formatCents(r.balanceCents)));
  }

  private reload(message: string): void {
    this.api.invoices(this.filter).subscribe(r => { this.rows = r; this.state.ok(message); }, e => this.state.fail(e.message));
  }
}
