import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { ClaimRow } from '../../core/models';
import { formatCents, parseMoneyToCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';
import { ClaimFilter, Page, checkClaimPayment, claimRemaining, filterClaims, paginate } from '../../core/workflow';
import { hasPermission } from '../../core/permissions';

@Component({
  selector: 'app-claims',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Claims</h2>
  <form *ngIf="canFile" [formGroup]="form" (ngSubmit)="file()">
    <label>Policy ID <input formControlName="policyId"></label>
    <label>Loss date <input formControlName="lossDate" placeholder="YYYY-MM-DD"></label>
    <label>Description <input formControlName="description"></label>
    <label>Reserve <input formControlName="reserve"></label>
    <button type="submit" [disabled]="busy || form.invalid">File claim</button>
  </form>
  <label>Show
    <select [formControl]="filter" (change)="apply(1)">
      <option value="all">all</option><option value="open">open</option><option value="closed">closed</option>
    </select>
  </label>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <p *ngIf="!loading && !loadError && view.total === 0">No claims.</p>
  <table *ngIf="view.total > 0">
    <tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th>Remaining</th><th *ngIf="canPay">Pay</th></tr>
    <tr *ngFor="let c of view.items">
      <td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ money(c.reserveCents) }}</td><td>{{ money(c.paidCents) }}</td>
      <td>{{ money(remaining(c)) }}</td>
      <td *ngIf="canPay">
        <ng-container *ngIf="c.status === 'open'">
          <input [formControl]="amountFor(c.id)" size="8" placeholder="0.00">
          <button type="button" [disabled]="busy" (click)="pay(c)">Pay</button>
        </ng-container>
      </td>
    </tr>
  </table>
  <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="apply($event)"></app-pager>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class ClaimsComponent extends BaseView implements OnInit {
  readonly form = new FormGroup({
    policyId: new FormControl('', [Validators.required, Validators.pattern(/^\d+$/)]),
    lossDate: new FormControl('', [dateValidator]),
    description: new FormControl('', [Validators.required]),
    reserve: new FormControl('', [Validators.required, moneyValidator])
  });
  readonly filter = new FormControl('all');
  readonly canFile: boolean;
  readonly canPay: boolean;
  view: Page<ClaimRow> = paginate([], 1, 15);
  private rows: ClaimRow[] = [];
  private readonly amounts = new Map<number, FormControl>();

  constructor(private api: ApiService, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    const role = session.user ? session.user.role : null;
    this.canFile = hasPermission(role, 'claim.write');
    this.canPay = hasPermission(role, 'payment.write');
  }

  money(c: number): string { return formatCents(c); }
  remaining(c: ClaimRow): number { return claimRemaining(c); }
  ngOnInit(): void { this.load(); }

  amountFor(id: number): FormControl {
    let c = this.amounts.get(id);
    if (!c) { c = new FormControl('', [Validators.required, moneyValidator]); this.amounts.set(id, c); }
    return c;
  }

  load(): void {
    this.fetch(this.api.claims(), r => { this.rows = r; this.amounts.clear(); this.apply(this.view.page); });
  }

  apply(page: number): void {
    this.view = paginate(filterClaims(this.rows, this.filter.value as ClaimFilter), page, 15);
    this.cdr.markForCheck();
  }

  file(): void {
    const v = this.form.getRawValue();
    this.act(this.api.fileClaim(Number(v.policyId), v.lossDate, v.description, v.reserve), r => {
      this.show('Filed ' + r.claimNo, 'ok');
      this.form.reset({ policyId: '', lossDate: '', description: '', reserve: '' });
      this.load();
    });
  }

  pay(c: ClaimRow): void {
    const ctl = this.amountFor(c.id);
    const problem = checkClaimPayment(c, parseMoneyToCents(String(ctl.value)));
    if (problem) { this.show(problem, 'error'); return; }
    this.act(this.api.payClaim(c.id, String(ctl.value)), () => {
      this.show('Payment recorded for ' + c.claimNo, 'ok');
      this.load();
    });
  }
}
