import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { PolicyDetail } from '../../core/models';
import { formatCents } from '../../core/money';
import { moneyValidator } from '../../core/validators';
import { PolicyAction, policyActions, todayIso } from '../../core/workflow';

@Component({
  selector: 'app-policy-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <p><a routerLink="/policies">&larr; All policies</a></p>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <section *ngIf="policy as p">
    <h2>{{ p.policyNo }} <small>({{ p.status }})</small></h2>
    <dl>
      <dt>Customer</dt><dd><a [routerLink]="['/customers', p.customerId]">{{ p.customerName }}</a></dd>
      <dt>Property</dt><dd>{{ p.address }} (built {{ p.yearBuilt }})</dd>
      <dt>Period</dt><dd>{{ p.effectiveDate }} to {{ p.expiryDate }}</dd>
      <dt>Coverage</dt><dd>{{ money(p.coverageLimitCents) }}</dd>
      <dt>Premium</dt><dd>{{ money(p.premiumCents) }}</dd>
    </dl>
    <div class="actions">
      <ng-container *ngIf="has('endorse')">
        <input [formControl]="limit" placeholder="New coverage limit">
        <button type="button" [disabled]="busy || limit.invalid" (click)="endorse()">Endorse</button>
      </ng-container>
      <button type="button" *ngIf="has('renew')" [disabled]="busy" (click)="renew()">Renew</button>
      <button type="button" *ngIf="has('invoice')" [disabled]="busy" (click)="invoice()">Create invoice</button>
      <button type="button" *ngIf="has('approve')" [disabled]="busy" (click)="decide('approve')">Approve referral</button>
      <button type="button" *ngIf="has('decline')" [disabled]="busy" (click)="decide('decline')">Decline referral</button>
      <button type="button" *ngIf="has('reinstate')" [disabled]="busy" (click)="reinstate()">Reinstate</button>
      <button type="button" *ngIf="has('cancel')" [disabled]="busy" (click)="cancel()">Cancel policy</button>
    </div>
    <h3>Claims</h3>
    <p *ngIf="p.claims.length === 0">None.</p>
    <ul><li *ngFor="let c of p.claims">{{ c.claimNo }} {{ c.status }}: reserve {{ money(c.reserveCents) }}, paid {{ money(c.paidCents) }}</li></ul>
    <h3>Invoices</h3>
    <p *ngIf="p.invoices.length === 0">None.</p>
    <ul><li *ngFor="let i of p.invoices">#{{ i.id }} {{ i.status }}: {{ money(i.paidCents) }} of {{ money(i.amountCents) }}, due {{ i.dueDate }}</li></ul>
    <p><a routerLink="/documents" [queryParams]="{ entity: 'policy', entityId: p.id }">Documents for this policy</a></p>
  </section>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class PolicyDetailComponent extends BaseView implements OnInit {
  readonly limit = new FormControl('', [Validators.required, moneyValidator]);
  policy: PolicyDetail | null = null;
  private actions: PolicyAction[] = [];
  private id = 0;

  constructor(private api: ApiService, private route: ActivatedRoute, private session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
  }

  money(c: number): string { return formatCents(c); }
  has(a: PolicyAction): boolean { return this.actions.includes(a); }

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load(): void {
    this.fetch(this.api.policy(this.id), p => {
      this.policy = p;
      const role = this.session.user ? this.session.user.role : 'viewer';
      this.actions = policyActions(p.status, role, p.expiryDate, todayIso());
    });
  }

  private done(text: string): () => void {
    return () => { this.show(text, 'ok'); this.load(); };
  }

  endorse(): void {
    this.act(this.api.endorse(this.id, String(this.limit.value)), r => {
      this.show('Coverage now ' + formatCents(r.coverageLimitCents) + ', premium ' + formatCents(r.premiumCents), 'ok');
      this.limit.reset('');
      this.load();
    });
  }
  renew(): void { this.act(this.api.renew(this.id), r => this.show('Renewal created: ' + r.policyNo, 'ok')); }
  reinstate(): void { this.act(this.api.reinstate(this.id), this.done('Policy reinstated')); }
  cancel(): void { this.act(this.api.cancelPolicy(this.id), this.done('Policy cancelled')); }
  decide(d: 'approve' | 'decline'): void { this.act(this.api.decideReferral(this.id, d), this.done('Referral ' + d + 'd')); }
  invoice(): void {
    this.act(this.api.createInvoice(this.id), r => { this.show('Invoice ' + r.invoiceId + ' created', 'ok'); this.load(); });
  }
}
