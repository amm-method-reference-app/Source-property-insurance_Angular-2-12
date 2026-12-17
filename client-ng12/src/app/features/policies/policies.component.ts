import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { PolicyRow, Quote } from '../../core/models';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';

@Component({
  selector: 'app-policies',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Policies</h2>
  <form [formGroup]="form" (ngSubmit)="doQuote()">
    <label>Property ID <input formControlName="propertyId"></label>
    <label>Coverage limit <input formControlName="coverageLimit" placeholder="250000.00"></label>
    <label>Effective date <input formControlName="effectiveDate" placeholder="YYYY-MM-DD"></label>
    <button type="submit" [disabled]="busy || form.get('propertyId')!.invalid || form.get('coverageLimit')!.invalid">Get quote</button>
    <button type="button" (click)="doBind()" [disabled]="busy || form.invalid || quote === null">Bind</button>
  </form>
  <p *ngIf="quote">Premium {{ money(quote.premiumCents) }} <span *ngIf="quote.referred">(will be referred to underwriting)</span></p>
  <label>Status filter
    <select [formControl]="filter" (change)="load()">
      <option value="">All</option><option value="bound">bound</option><option value="referred">referred</option><option value="cancelled">cancelled</option>
    </select>
  </label>
  <p *ngIf="rows.length === 0">No policies.</p>
  <table *ngIf="rows.length > 0">
    <tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th></th></tr>
    <tr *ngFor="let p of rows">
      <td><a [routerLink]="[p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td><td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td>
      <td>
        <ng-container *ngIf="p.status === 'referred' && session.can('admin', 'underwriter')">
          <button (click)="decide(p, 'approve')">Approve</button>
          <button (click)="decide(p, 'decline')">Decline</button>
        </ng-container>
        <button *ngIf="p.status === 'bound'" (click)="cancel(p)">Cancel</button>
      </td>
    </tr>
  </table>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class PoliciesComponent implements OnInit {
  readonly form = new FormGroup({
    propertyId: new FormControl('', [Validators.required, Validators.pattern(/^\d+$/)]),
    coverageLimit: new FormControl('', [Validators.required, moneyValidator]),
    effectiveDate: new FormControl('', [dateValidator])
  });
  readonly filter = new FormControl('');
  rows: PolicyRow[] = [];
  quote: Quote | null = null;
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  constructor(private api: ApiService, public session: SessionService, private cdr: ChangeDetectorRef) {
    // Any edit invalidates a previous quote so a stale premium is never bound.
    this.form.valueChanges.subscribe(() => { this.quote = null; });
  }

  money(c: number): string { return formatCents(c); }
  ngOnInit(): void { this.load(); }

  load(): void {
    this.api.policies(this.filter.value as string).subscribe({
      next: r => { this.rows = r; this.cdr.markForCheck(); },
      error: (e: Error) => this.show(e.message, 'error')
    });
  }

  doQuote(): void {
    if (this.busy) { return; }
    const v = this.form.getRawValue();
    this.busy = true;
    this.api.quote(Number(v.propertyId), v.coverageLimit).subscribe({
      next: q => { this.quote = q; },
      error: (e: Error) => this.show(e.message, 'error'),
      complete: () => { this.busy = false; this.cdr.markForCheck(); }
    });
  }

  doBind(): void {
    if (this.busy || this.quote === null) { return; }
    const v = this.form.getRawValue();
    this.busy = true;
    this.api.bind(Number(v.propertyId), v.coverageLimit, v.effectiveDate).subscribe({
      next: r => { this.show(`Created ${r.policyNo} (${r.status})`, 'ok'); this.load(); },
      error: (e: Error) => this.show(e.message, 'error'),
      complete: () => { this.busy = false; this.cdr.markForCheck(); }
    });
  }

  decide(p: PolicyRow, d: 'approve' | 'decline'): void {
    this.api.decideReferral(p.id, d).subscribe({
      next: () => { this.show(`${p.policyNo} ${d}d`, 'ok'); this.load(); },
      error: (e: Error) => this.show(e.message, 'error')
    });
  }

  cancel(p: PolicyRow): void {
    this.api.cancelPolicy(p.id).subscribe({
      next: () => { this.show(`${p.policyNo} cancelled`, 'ok'); this.load(); },
      error: (e: Error) => this.show(e.message, 'error')
    });
  }

  private show(m: string, k: 'ok' | 'error'): void { this.message = m; this.kind = k; this.cdr.markForCheck(); }
}
