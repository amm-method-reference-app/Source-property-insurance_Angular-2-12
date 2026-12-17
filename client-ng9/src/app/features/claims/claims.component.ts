import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ClaimRow } from '../../core/models';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';

@Component({
  selector: 'app-claims',
  template: `
  <h2>Claims</h2>
  <form [formGroup]="form" (ngSubmit)="file()">
    <label>Policy ID <input formControlName="policyId"></label>
    <label>Loss date <input formControlName="lossDate" placeholder="YYYY-MM-DD"></label>
    <label>Description <input formControlName="description"></label>
    <label>Reserve <input formControlName="reserve"></label>
    <button [disabled]="form.invalid || busy">File claim</button>
  </form>
  <table *ngIf="rows.length"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th>Pay</th></tr>
    <tr *ngFor="let c of rows"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ money(c.reserveCents) }}</td><td>{{ money(c.paidCents) }}</td>
      <td><input #amt size="8" placeholder="0.00"><button (click)="pay(c, amt.value); amt.value=''" [disabled]="busy">Pay</button></td></tr></table>
  <p *ngIf="!rows.length">No claims.</p>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class ClaimsComponent implements OnInit {
  form: FormGroup;
  rows: ClaimRow[] = [];
  busy = false;
  message = '';
  kind: 'ok' | 'error' = 'ok';

  constructor(fb: FormBuilder, private api: ApiService) {
    this.form = fb.group({
      policyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
      lossDate: ['', dateValidator],
      description: ['', Validators.required],
      reserve: ['', [Validators.required, moneyValidator]]
    });
  }

  money(c: number): string { return formatCents(c); }
  ngOnInit(): void { this.load(); }
  load(): void { this.api.claims().subscribe(r => this.rows = r, e => this.show(e.message, 'error')); }

  file(): void {
    if (this.busy) { return; }
    const v = this.form.value;
    this.busy = true;
    this.api.fileClaim(Number(v.policyId), v.lossDate, v.description, v.reserve).subscribe(
      r => { this.busy = false; this.show('Filed ' + r.claimNo, 'ok'); this.form.reset(); this.load(); },
      e => { this.busy = false; this.show(e.message, 'error'); });
  }

  pay(c: ClaimRow, amount: string): void {
    this.busy = true;
    this.api.payClaim(c.id, amount).subscribe(
      () => { this.busy = false; this.show('Payment recorded for ' + c.claimNo, 'ok'); this.load(); },
      e => { this.busy = false; this.show(e.message, 'error'); });
  }

  private show(m: string, k: 'ok' | 'error'): void { this.message = m; this.kind = k; }
}
