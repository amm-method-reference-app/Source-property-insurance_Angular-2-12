import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { PolicyDetail } from '../../core/models';
import { invoiceBalance, parseId, policyActions, PolicyActions } from '../../core/helpers';
import { moneyValidator } from '../../core/validators';

@Component({
  selector: 'app-policy-detail',
  template: `
  <app-loading [active]="state.loading"></app-loading>
  <section *ngIf="p">
    <h2>Policy {{ p.policyNo }} <small>({{ p.status }})</small></h2>
    <p>Customer <a [routerLink]="['/customer', p.customerId]">{{ p.customerName }}</a>, property {{ p.address }} (built {{ p.yearBuilt }})</p>
    <p>Coverage {{ p.coverageLimitCents | cents }}, premium {{ p.premiumCents | cents }}, {{ p.effectiveDate }} to {{ p.expiryDate }}</p>
    <div class="actions">
      <span *ngIf="actions.endorse"><input #lim size="12" placeholder="new limit">
        <button (click)="endorse(lim.value)" [disabled]="state.busy">Endorse coverage</button></span>
      <button *ngIf="actions.renew" (click)="renew()" [disabled]="state.busy">Renew</button>
      <button *ngIf="actions.invoice" (click)="invoice()" [disabled]="state.busy">Create invoice</button>
      <button *ngIf="actions.cancel" (click)="cancel()" [disabled]="state.busy">Cancel policy</button>
      <button *ngIf="actions.reinstate" (click)="reinstate()" [disabled]="state.busy">Reinstate</button>
      <span *ngIf="p.status === 'referred' && session.can('underwriter', 'admin')">
        <button (click)="decide('approve')" [disabled]="state.busy">Approve referral</button>
        <button (click)="decide('decline')" [disabled]="state.busy">Decline referral</button></span>
    </div>
    <h3>Claims</h3>
    <p *ngIf="!p.claims.length">None.</p>
    <table *ngIf="p.claims.length"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th></th></tr>
      <tr *ngFor="let c of p.claims"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ c.reserveCents | cents }}</td><td>{{ c.paidCents | cents }}</td>
        <td><a [routerLink]="['/documents', 'claim', c.id]">Documents</a></td></tr></table>
    <h3>Invoices</h3>
    <p *ngIf="!p.invoices.length">None.</p>
    <table *ngIf="p.invoices.length"><tr><th>#</th><th>Amount</th><th>Balance</th><th>Due</th><th>Status</th></tr>
      <tr *ngFor="let i of p.invoices"><td>{{ i.id }}</td><td>{{ i.amountCents | cents }}</td><td>{{ balance(i) | cents }}</td><td>{{ i.dueDate }}</td><td>{{ i.status }}</td></tr></table>
    <p><a [routerLink]="['/documents', 'policy', p.id]">Policy documents</a></p>
  </section>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class PolicyDetailComponent implements OnInit {
  state = new ActionState();
  p: PolicyDetail | null = null;
  private id = 0;
  constructor(private route: ActivatedRoute, private api: ApiService, public session: SessionService) {}

  get actions(): PolicyActions {
    return policyActions(this.p ? this.p.status : 'quoted', this.session.user ? this.session.user.role : null);
  }
  balance(i: { amountCents: number; paidCents: number }): number { return invoiceBalance(i); }

  ngOnInit(): void {
    this.route.paramMap.subscribe(m => {
      const id = parseId(m.get('id'));
      if (id === null) { this.state.show('Unknown policy', 'error'); return; }
      this.id = id;
      this.load();
    });
  }

  load(): void { this.state.load(this.api.policy(this.id), p => this.p = p); }

  endorse(limit: string): void {
    if (moneyValidator({ value: limit } as any) || !limit) { this.state.show('Enter a coverage limit such as 300000.00', 'error'); return; }
    this.state.run(this.api.endorse(this.id, limit), r => 'Endorsed. New premium ' + (r.premiumCents / 100).toFixed(2), () => this.load());
  }
  renew(): void { this.state.run(this.api.renew(this.id), r => 'Renewal created: ' + r.policyNo, () => this.load()); }
  invoice(): void { this.state.run(this.api.createInvoice(this.id), r => 'Invoice ' + r.invoiceId + ' created', () => this.load()); }
  cancel(): void { this.state.run(this.api.cancelPolicy(this.id), 'Policy cancelled', () => this.load()); }
  reinstate(): void { this.state.run(this.api.reinstate(this.id), 'Policy reinstated', () => this.load()); }
  decide(d: 'approve' | 'decline'): void { this.state.run(this.api.decideReferral(this.id, d), 'Referral ' + d + 'd', () => this.load()); }
}
