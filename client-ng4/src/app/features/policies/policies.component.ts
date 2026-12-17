import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { PolicyRow, Quote } from '../../core/models';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';

@Component({
  selector: 'app-policies',
  template: `
  <h2>Policies</h2>
  <form [formGroup]="form" (ngSubmit)="doQuote()">
    <label>Property ID <input formControlName="propertyId"></label>
    <label>Coverage limit <input formControlName="coverageLimit" placeholder="250000.00"></label>
    <label>Effective date <input formControlName="effectiveDate" placeholder="YYYY-MM-DD"></label>
    <button type="submit" [disabled]="form.get('propertyId').invalid || form.get('coverageLimit').invalid || busy">Get quote</button>
    <button type="button" (click)="doBind()" [disabled]="form.invalid || busy || !quote">Bind</button>
  </form>
  <p *ngIf="quote">Premium {{ money(quote.premiumCents) }} <span *ngIf="quote.referred">(will be referred to underwriting)</span></p>
  <label>Status filter <select [(ngModel)]="filter" (change)="load()">
    <option value="">All</option><option>bound</option><option>referred</option><option>cancelled</option></select></label>
  <p *ngIf="!rows.length">No policies.</p>
  <table *ngIf="rows.length"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th></th></tr>
    <tr *ngFor="let p of rows"><td><a [routerLink]="['/policies', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td><td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td>
      <td><button *ngIf="p.status === 'referred' && session.can('admin','underwriter')" (click)="decide(p, 'approve')">Approve</button>
          <button *ngIf="p.status === 'referred' && session.can('admin','underwriter')" (click)="decide(p, 'decline')">Decline</button>
          <button *ngIf="p.status === 'bound'" (click)="cancel(p)">Cancel</button></td></tr></table>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class PoliciesComponent implements OnInit {
  form: FormGroup;
  rows: PolicyRow[] = [];
  quote: Quote | null = null;
  filter = '';
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  constructor(fb: FormBuilder, private api: ApiService, public session: SessionService, private route: ActivatedRoute) {
    this.form = fb.group({
      propertyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      coverageLimit: ['', [Validators.required, moneyValidator]],
      effectiveDate: ['', dateValidator]
    });
    // Any edit invalidates a previous quote so a stale premium is never bound.
    this.form.valueChanges.subscribe(() => { this.quote = null; });
  }

  money(c: number): string { return formatCents(c); }
  ngOnInit(): void {
    const q = this.route.snapshot.queryParams;
    if (q['status']) { this.filter = q['status']; }
    if (q['propertyId'] && /^\d+$/.test(q['propertyId'])) { this.form.patchValue({ propertyId: q['propertyId'] }); }
    this.load();
  }

  load(): void {
    this.api.policies(this.filter).subscribe(r => this.rows = r, e => this.show(e.message, 'error'));
  }

  doQuote(): void {
    const v = this.form.value;
    this.busy = true;
    this.api.quote(Number(v.propertyId), v.coverageLimit).subscribe(
      q => { this.busy = false; const saved = this.form.value; this.form.setValue(saved, { emitEvent: false }); this.quote = q; },
      e => { this.busy = false; this.show(e.message, 'error'); });
  }

  doBind(): void {
    const v = this.form.value;
    this.busy = true;
    this.api.bind(Number(v.propertyId), v.coverageLimit, v.effectiveDate).subscribe(
      r => { this.busy = false; this.show('Created ' + r.policyNo + ' (' + r.status + ')', 'ok'); this.load(); },
      e => { this.busy = false; this.show(e.message, 'error'); });
  }

  decide(p: PolicyRow, d: 'approve' | 'decline'): void {
    this.api.decideReferral(p.id, d).subscribe(() => { this.show(p.policyNo + ' ' + d + 'd', 'ok'); this.load(); }, e => this.show(e.message, 'error'));
  }

  cancel(p: PolicyRow): void {
    this.api.cancelPolicy(p.id).subscribe(() => { this.show(p.policyNo + ' cancelled', 'ok'); this.load(); }, e => this.show(e.message, 'error'));
  }

  private show(m: string, k: 'ok' | 'error'): void { this.message = m; this.kind = k; }
}
