import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { CustomerDetail, PropertyRow, Quote } from '../../core/models';
import { formatCents } from '../../core/money';
import { dateValidator, moneyValidator } from '../../core/validators';
import { hasPermission } from '../../core/permissions';

@Component({
  selector: 'app-customer-detail',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <p><a routerLink="/customers">&larr; All customers</a></p>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <section *ngIf="customer as c">
    <h2>{{ c.fullName }}</h2>
    <p>{{ c.email }} &middot; {{ c.phone }}</p>
    <h3>Properties</h3>
    <table>
      <tr><th>ID</th><th>Address</th><th>Type</th><th>Built</th><th *ngIf="canQuote"></th></tr>
      <tr *ngFor="let pr of c.properties">
        <td>{{ pr.id }}</td><td>{{ pr.address }}</td><td>{{ pr.propertyType }}</td><td>{{ pr.yearBuilt }}</td>
        <td *ngIf="canQuote"><button type="button" (click)="select(pr)">Quote</button></td>
      </tr>
    </table>
    <form *ngIf="selected" [formGroup]="quoteForm" (ngSubmit)="getQuote()">
      <h4>Quote for property {{ selected.id }}</h4>
      <label>Coverage limit <input formControlName="coverageLimit" placeholder="250000.00"></label>
      <label>Effective date <input formControlName="effectiveDate" placeholder="YYYY-MM-DD"></label>
      <button type="submit" [disabled]="busy || quoteForm.get('coverageLimit')!.invalid">Get quote</button>
      <button type="button" [disabled]="busy || quoteForm.invalid || !quote" (click)="bind()">Bind</button>
      <span *ngIf="quote"> Premium {{ money(quote.premiumCents) }}<span *ngIf="quote.referred"> (referral)</span></span>
    </form>
    <h3>Policies</h3>
    <p *ngIf="c.policies.length === 0">None.</p>
    <table *ngIf="c.policies.length > 0">
      <tr><th>Policy</th><th>Status</th><th>Period</th><th>Coverage</th><th>Premium</th></tr>
      <tr *ngFor="let p of c.policies">
        <td><a [routerLink]="['/policies', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td>
        <td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td><td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td>
      </tr>
    </table>
    <p><a routerLink="/documents" [queryParams]="{ entity: 'customer', entityId: c.id }">Documents for this customer</a></p>
  </section>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class CustomerDetailComponent extends BaseView implements OnInit {
  readonly quoteForm = new FormGroup({
    coverageLimit: new FormControl('', [Validators.required, moneyValidator]),
    effectiveDate: new FormControl('', [Validators.required, dateValidator])
  });
  readonly canQuote: boolean;
  customer: CustomerDetail | null = null;
  selected: PropertyRow | null = null;
  quote: Quote | null = null;
  private id = 0;

  constructor(private api: ApiService, private route: ActivatedRoute, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.canQuote = hasPermission(session.user ? session.user.role : null, 'policy.write');
    // A changed limit or date invalidates the shown premium.
    this.quoteForm.valueChanges.subscribe(() => { this.quote = null; });
  }

  money(c: number): string { return formatCents(c); }

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load(): void { this.fetch(this.api.customer(this.id), c => { this.customer = c; }); }

  select(pr: PropertyRow): void {
    this.selected = pr;
    this.quoteForm.reset({ coverageLimit: '', effectiveDate: '' });
  }

  getQuote(): void {
    if (!this.selected) { return; }
    this.act(this.api.quote(this.selected.id, String(this.quoteForm.get('coverageLimit')!.value)), q => { this.quote = q; });
  }

  bind(): void {
    if (!this.selected || !this.quote) { return; }
    const v = this.quoteForm.getRawValue();
    this.act(this.api.bind(this.selected.id, v.coverageLimit, v.effectiveDate), r => {
      this.show('Created ' + r.policyNo + ' (' + r.status + ')', 'ok');
      this.selected = null;
      this.load();
    });
  }
}
