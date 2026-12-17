import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Observable } from 'rxjs';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { PolicyDetail } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { ACTION_DONE, ACTION_LABEL, PolicyAction, allowedActions } from '../../core/policy-rules';
import { formatCents, parseMoneyToCents } from '../../core/money';
import { balanceCents } from '../../core/invoice-math';
import { InvoiceRow } from '../../core/models';

@Component({
  selector: 'app-policy-detail',
  template: `
  <p><a routerLink="/policies">Back to policies</a></p>
  <app-state [state]="state"></app-state>
  <section *ngIf="p">
    <h2>Policy {{ p.policyNo }} <small>({{ p.status }})</small></h2>
    <p>Customer <a [routerLink]="['/customers', p.customerId]">{{ p.customerName }}</a>; property {{ p.address }} (built {{ p.yearBuilt }})</p>
    <p>Coverage {{ money(p.coverageLimitCents) }}; premium {{ money(p.premiumCents) }}; term {{ p.effectiveDate }} to {{ p.expiryDate }}</p>
    <div class="actions">
      <button type="button" *ngFor="let a of actions()" (click)="start(a)" [disabled]="state.busy">{{ label(a) }}</button>
    </div>
    <form *ngIf="pending === 'endorse'" (ngSubmit)="confirmEndorse()">
      <label>New coverage limit <input name="limit" [(ngModel)]="limit" placeholder="300000.00"></label>
      <button type="submit" [disabled]="state.busy">Apply endorsement</button>
      <button type="button" (click)="pending = null">Cancel</button>
    </form>
    <p *ngIf="pending === 'cancel'">Cancel this policy?
      <button type="button" (click)="run('cancel')" [disabled]="state.busy">Yes, cancel</button>
      <button type="button" (click)="pending = null">No</button></p>
    <h3>Claims</h3>
    <p *ngIf="!p.claims.length">None.</p>
    <ul><li *ngFor="let c of p.claims">{{ c.claimNo }} - {{ c.status }}, reserve {{ money(c.reserveCents) }}, paid {{ money(c.paidCents) }}</li></ul>
    <h3>Invoices</h3>
    <p *ngIf="!p.invoices.length">None.</p>
    <ul><li *ngFor="let i of p.invoices">{{ money(i.amountCents) }} due {{ i.dueDate }} - {{ i.status }}, balance {{ money(balance(i)) }}</li></ul>
    <p><a routerLink="/documents">Documents</a> can be attached with record ID {{ p.id }} (policy).</p>
  </section>`
})
export class PolicyDetailComponent implements OnInit {
  state = new ViewState();
  p: PolicyDetail | null = null;
  pending: PolicyAction | null = null;
  limit = '';

  constructor(private route: ActivatedRoute, private api: ApiService, private session: SessionService) {}

  ngOnInit(): void { this.load(); }
  money(c: number): string { return formatCents(c); }
  label(a: PolicyAction): string { return ACTION_LABEL[a]; }
  balance(i: { amountCents: number; paidCents: number }): number { return balanceCents(i as InvoiceRow); }
  actions(): PolicyAction[] { return this.p ? allowedActions(this.p.status, this.session.user ? this.session.user.role : null) : []; }
  private id(): number { return Number(this.route.snapshot.paramMap.get('id')); }

  load(): void { this.state.load(this.api.policy(this.id()), d => this.p = d); }

  start(a: PolicyAction): void {
    if (a === 'endorse' || a === 'cancel') { this.pending = a; this.limit = ''; } else { this.run(a); }
  }

  confirmEndorse(): void {
    const cents = parseMoneyToCents(this.limit);
    if (cents === null || cents <= 0) { this.state.fail('Enter a positive coverage limit with at most 2 decimals'); return; }
    this.run('endorse');
  }

  run(a: PolicyAction): void {
    const id = this.id();
    const calls: { [k in PolicyAction]: () => Observable<any> } = {
      endorse: () => this.api.endorse(id, this.limit),
      renew: () => this.api.renew(id),
      reinstate: () => this.api.reinstate(id),
      cancel: () => this.api.cancelPolicy(id),
      invoice: () => this.api.createInvoice(id),
      approve: () => this.api.decideReferral(id, 'approve'),
      decline: () => this.api.decideReferral(id, 'decline')
    };
    this.state.submit(calls[a](), ACTION_DONE[a], () => { this.pending = null; this.load(); });
  }
}
