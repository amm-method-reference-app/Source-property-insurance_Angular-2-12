import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { InvoiceRow } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { balanceCents, isOverdue, summarize, validatePayment, InvoiceSummary } from '../../core/invoice-math';
import { formatCents } from '../../core/money';
import { todayIso } from '../../core/dates';

@Component({
  selector: 'app-invoices',
  template: `
  <h2>Billing</h2>
  <app-state [state]="state"></app-state>
  <p>Open invoices: {{ summary.openCount }}. Outstanding {{ money(summary.outstandingCents) }},
    of which overdue {{ money(summary.overdueCents) }}. Collected {{ money(summary.paidCents) }}.</p>
  <label>Status <select [(ngModel)]="status" (change)="load()">
    <option value="">All</option><option value="open">open</option><option value="paid">paid</option><option value="void">void</option></select></label>
  <label>Search <input [(ngModel)]="table.text" placeholder="policy number"></label>
  <label><input type="checkbox" [(ngModel)]="overdueOnly" (change)="applyFilter()"> Overdue only</label>
  <table *ngIf="table.view().total">
    <tr><th (click)="table.sortBy('policyNo')">Policy{{ table.indicator('policyNo') }}</th>
      <th (click)="table.sortBy('amountCents')">Amount{{ table.indicator('amountCents') }}</th><th>Paid</th><th>Balance</th>
      <th (click)="table.sortBy('dueDate')">Due{{ table.indicator('dueDate') }}</th><th>Status</th><th>Payment</th></tr>
    <tr *ngFor="let i of table.view().items" [class.overdue]="overdue(i)">
      <td>{{ i.policyNo }}</td><td>{{ money(i.amountCents) }}</td><td>{{ money(i.paidCents) }}</td><td>{{ money(balance(i)) }}</td>
      <td>{{ i.dueDate }}</td><td>{{ i.status }}</td>
      <td><span *ngIf="canPay && i.status === 'open'">
        <input [(ngModel)]="amounts[i.id]" placeholder="0.00" size="9">
        <button type="button" (click)="pay(i)" [disabled]="state.busy">Pay</button></span></td></tr>
  </table>
  <p *ngIf="!table.view().total && !state.loading">No invoices match.</p>
  <app-pager [table]="table"></app-pager>`
})
export class InvoicesComponent implements OnInit {
  state = new ViewState();
  table = new TableView<InvoiceRow>(['policyNo', 'status', 'dueDate'], 10);
  summary: InvoiceSummary = { openCount: 0, outstandingCents: 0, overdueCents: 0, paidCents: 0 };
  status = '';
  overdueOnly = false;
  amounts: { [id: number]: string } = {};
  today = todayIso();
  canPay: boolean;

  constructor(private api: ApiService, session: SessionService) { this.canPay = session.can('admin', 'agent'); }

  money(c: number): string { return formatCents(c); }
  balance(i: InvoiceRow): number { return balanceCents(i); }
  overdue(i: InvoiceRow): boolean { return isOverdue(i, this.today); }
  ngOnInit(): void { this.load(); }

  load(): void {
    this.state.load(this.api.invoices(this.status), rows => {
      this.table.setRows(rows);
      this.summary = summarize(rows, this.today);
      this.applyFilter();
    });
  }

  applyFilter(): void {
    this.table.setFilter(String(this.overdueOnly), this.overdueOnly ? (r => this.overdue(r)) : null);
  }

  pay(i: InvoiceRow): void {
    const check = validatePayment(i, this.amounts[i.id] || '');
    if (!check.ok) { this.state.fail(check.error); return; }
    this.state.submit(this.api.payInvoice(i.id, this.amounts[i.id]), r => 'Paid; balance now ' + formatCents(r.balanceCents),
      () => { delete this.amounts[i.id]; this.load(); });
  }
}
