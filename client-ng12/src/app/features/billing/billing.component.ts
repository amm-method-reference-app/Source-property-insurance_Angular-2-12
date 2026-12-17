import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { InvoiceRow, InvoiceStatus } from '../../core/models';
import { formatCents, parseMoneyToCents } from '../../core/money';
import { moneyValidator } from '../../core/validators';
import { Page, checkPayment, invoiceBalance, paginate, totalOutstanding } from '../../core/workflow';
import { hasPermission } from '../../core/permissions';

@Component({
  selector: 'app-billing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Billing</h2>
  <form *ngIf="canBill" [formGroup]="createForm" (ngSubmit)="create()">
    <label>Policy ID <input formControlName="policyId" inputmode="numeric"></label>
    <button type="submit" [disabled]="busy || createForm.invalid">Create invoice</button>
  </form>
  <label>Status
    <select [formControl]="filter" (change)="load()">
      <option value="">All</option><option value="open">open</option><option value="paid">paid</option><option value="void">void</option>
    </select>
  </label>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <p *ngIf="!loading && !loadError && rows.length === 0">No invoices.</p>
  <table *ngIf="rows.length > 0">
    <tr><th>Policy</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due</th><th>Status</th><th *ngIf="canBill">Payment</th></tr>
    <tr *ngFor="let r of view.items">
      <td>{{ r.policyNo }}</td><td>{{ money(r.amountCents) }}</td><td>{{ money(r.paidCents) }}</td>
      <td>{{ money(balance(r)) }}</td><td>{{ r.dueDate }}</td><td>{{ r.status }}</td>
      <td *ngIf="canBill">
        <ng-container *ngIf="r.status === 'open'">
          <input [formControl]="amountFor(r.id)" placeholder="0.00" size="10">
          <button type="button" [disabled]="busy" (click)="pay(r)">Pay</button>
        </ng-container>
      </td>
    </tr>
  </table>
  <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="goto($event)"></app-pager>
  <p>Outstanding in view: {{ money(outstanding) }}</p>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class BillingComponent extends BaseView implements OnInit {
  readonly createForm = new FormGroup({ policyId: new FormControl('', [Validators.required, Validators.pattern(/^\d+$/)]) });
  readonly filter = new FormControl('');
  readonly canBill: boolean;
  rows: InvoiceRow[] = [];
  outstanding = 0;
  view: Page<InvoiceRow> = paginate([], 1, 15);
  private readonly amounts = new Map<number, FormControl>();

  constructor(private api: ApiService, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.canBill = hasPermission(session.user ? session.user.role : null, 'billing.write');
  }

  money(c: number): string { return formatCents(c); }
  balance(r: InvoiceRow): number { return invoiceBalance(r); }
  ngOnInit(): void { this.load(); }
  goto(page: number): void { this.view = paginate(this.rows, page, 15); this.cdr.markForCheck(); }

  amountFor(id: number): FormControl {
    let c = this.amounts.get(id);
    if (!c) { c = new FormControl('', [Validators.required, moneyValidator]); this.amounts.set(id, c); }
    return c;
  }

  load(): void {
    this.fetch(this.api.invoices(this.filter.value as InvoiceStatus | ''), r => {
      this.rows = r;
      this.view = paginate(r, this.view.page, 15);
      this.outstanding = totalOutstanding(r);
      this.amounts.clear();
    });
  }

  create(): void {
    const id = Number(this.createForm.get('policyId')!.value);
    this.act(this.api.createInvoice(id), r => {
      this.show('Invoice ' + r.invoiceId + ' created for ' + formatCents(r.amountCents), 'ok');
      this.createForm.reset({ policyId: '' });
      this.load();
    });
  }

  pay(r: InvoiceRow): void {
    const ctl = this.amountFor(r.id);
    const problem = checkPayment(r, parseMoneyToCents(String(ctl.value)));
    if (problem) { this.show(problem, 'error'); return; }
    this.act(this.api.payInvoice(r.id, String(ctl.value)), p => {
      this.show('Paid. Balance now ' + formatCents(p.balanceCents), 'ok');
      this.load();
    });
  }
}
