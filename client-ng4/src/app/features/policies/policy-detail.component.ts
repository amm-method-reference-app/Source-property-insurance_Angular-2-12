import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { PolicyDetail } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { parseMoneyToCents } from '../../core/money';
import { daysUntil, renewalOpen } from '../../core/helpers';
import { ConfirmService } from '../../shared/confirm.service';

@Component({
  selector: 'app-policy-detail',
  template: `
  <app-loading [active]="state.busy"></app-loading>
  <div *ngIf="p">
    <h2>{{ p.policyNo }} <span [class]="p.status | statusClass">{{ p.status }}</span></h2>
    <p>Customer <a [routerLink]="['/customers', p.customerId]">{{ p.customerName }}</a>, {{ p.address }} (built {{ p.yearBuilt }})</p>
    <p>Term {{ p.effectiveDate }} to {{ p.expiryDate }} ({{ expiryDays }} days left). Coverage {{ p.coverageLimitCents | money }}, premium {{ p.premiumCents | money }}.</p>
    <fieldset *ngIf="p.status === 'bound' && canWrite">
      <legend>Endorse coverage</legend>
      <input [(ngModel)]="newLimit" name="newLimit" placeholder="New limit, e.g. 300000.00">
      <button type="button" (click)="endorse()" [disabled]="state.busy || !limitValid">Endorse</button>
    </fieldset>
    <p class="actions">
      <button type="button" *ngIf="p.status === 'bound' && canWrite" (click)="renew()" [disabled]="state.busy || !canRenew"
        [title]="canRenew ? '' : 'Renewal opens 60 days before expiry'">Renew</button>
      <button type="button" *ngIf="p.status === 'bound' && canWrite" (click)="cancel()" [disabled]="state.busy">Cancel policy</button>
      <button type="button" *ngIf="p.status === 'cancelled' && canRefer" (click)="reinstate()" [disabled]="state.busy">Reinstate</button>
      <button type="button" *ngIf="p.status === 'referred' && canRefer" (click)="decide('approve')" [disabled]="state.busy">Approve referral</button>
      <button type="button" *ngIf="p.status === 'referred' && canRefer" (click)="decide('decline')" [disabled]="state.busy">Decline referral</button>
      <button type="button" *ngIf="p.status === 'bound' && canBill && !p.invoices.length" (click)="invoice()" [disabled]="state.busy">Create invoice</button>
    </p>
    <h3>Claims</h3>
    <p *ngIf="!p.claims.length">No claims on this policy.</p>
    <table *ngIf="p.claims.length"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th></tr>
      <tr *ngFor="let c of p.claims"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ c.reserveCents | money }}</td><td>{{ c.paidCents | money }}</td></tr></table>
    <h3>Invoices</h3>
    <p *ngIf="!p.invoices.length">Not invoiced.</p>
    <table *ngIf="p.invoices.length"><tr><th>ID</th><th>Due</th><th>Amount</th><th>Paid</th><th>Status</th></tr>
      <tr *ngFor="let i of p.invoices"><td>{{ i.id }}</td><td>{{ i.dueDate }}</td><td>{{ i.amountCents | money }}</td><td>{{ i.paidCents | money }}</td><td>{{ i.status }}</td></tr></table>
    <app-document-list entity="policy" [entityId]="p.id"></app-document-list>
  </div>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>
  <p><a routerLink="/policies">Back to policies</a></p>`
})
export class PolicyDetailComponent implements OnInit {
  p: PolicyDetail | null = null;
  newLimit = '';
  state = new BusyTracker();
  private id = 0;

  constructor(private api: ApiService, private session: SessionService, private route: ActivatedRoute, private confirm: ConfirmService) {}

  get canWrite(): boolean { return this.session.can('admin', 'underwriter', 'agent'); }
  get canRefer(): boolean { return this.session.can('underwriter'); }
  get canBill(): boolean { return this.session.can('admin', 'agent'); }
  get limitValid(): boolean { const c = parseMoneyToCents(this.newLimit); return c !== null && c > 0; }
  get canRenew(): boolean { return !!this.p && renewalOpen(this.p.expiryDate); }
  get expiryDays(): number { return this.p ? daysUntil(this.p.expiryDate) : 0; }

  ngOnInit(): void {
    this.route.params.subscribe(params => { this.id = Number(params['id']); this.load(); });
  }

  load(): void { this.state.run(() => this.api.policy(this.id), p => { this.p = p; }); }

  endorse(): void {
    this.state.run(() => this.api.endorse(this.id, this.newLimit), () => { this.newLimit = ''; this.load(); }, () => 'Endorsement saved');
  }
  renew(): void { this.state.run(() => this.api.renew(this.id), r => this.reloadWith('Renewed as ' + r.policyNo)); }
  cancel(): void {
    this.confirm.ask('Cancel ' + (this.p ? this.p.policyNo : 'this policy') + '?',
      () => this.state.run(() => this.api.cancelPolicy(this.id), () => this.reloadWith('Policy cancelled')), 'Cancel policy');
  }
  reinstate(): void { this.state.run(() => this.api.reinstate(this.id), () => this.reloadWith('Policy reinstated')); }
  decide(d: 'approve' | 'decline'): void { this.state.run(() => this.api.decideReferral(this.id, d), () => this.reloadWith('Referral ' + d + 'd')); }
  invoice(): void { this.state.run(() => this.api.createInvoice(this.id), () => this.reloadWith('Invoice created')); }

  private reloadWith(message: string): void {
    this.api.policy(this.id).subscribe(p => { this.p = p; this.state.ok(message); }, e => this.state.fail(e.message));
  }
}
