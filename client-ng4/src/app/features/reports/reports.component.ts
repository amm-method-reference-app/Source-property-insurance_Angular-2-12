import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { BusyTracker } from '../../shared/busy';
import { ClaimRow, PolicyRow } from '../../core/models';
import { Tally, lossRatio, tally } from '../../core/helpers';

@Component({
  selector: 'app-reports',
  template: `
  <h2>Reports</h2>
  <button (click)="run()" [disabled]="state.busy">Generate reports</button>
  <app-loading [active]="state.busy"></app-loading>
  <p *ngIf="generatedAt">Generated {{ generatedAt | dateTime }}</p>
  <div *ngIf="generatedAt">
    <h3>Policies by status</h3>
    <table><tr><th>Status</th><th>Count</th><th>Premium</th></tr>
      <tr *ngFor="let t of byStatus"><td>{{ t.label }}</td><td>{{ t.count }}</td><td>{{ t.cents | money }}</td></tr></table>
    <h3>Claims by status</h3>
    <table><tr><th>Status</th><th>Count</th><th>Reserve</th></tr>
      <tr *ngFor="let t of claimStatus"><td>{{ t.label }}</td><td>{{ t.count }}</td><td>{{ t.cents | money }}</td></tr></table>
    <p>Loss ratio (paid claims / bound premium): <b>{{ ratio }}%</b></p>
  </div>
  <pre *ngIf="csv">{{ csv }}</pre>
  <button *ngIf="csv" (click)="download()">Download CSV</button>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class ReportsComponent {
  csv = '';
  generatedAt = '';
  byStatus: Tally[] = [];
  claimStatus: Tally[] = [];
  ratio = 0;
  state = new BusyTracker();
  constructor(private api: ApiService) {}

  run(): void {
    this.state.run(() => this.api.policiesCsv(), t => {
      this.csv = t;
      this.api.policies().subscribe(p => this.loadClaims(p), e => this.state.fail(e.message));
    });
  }

  private loadClaims(policies: PolicyRow[]): void {
    this.api.claims().subscribe((claims: ClaimRow[]) => {
      this.byStatus = tally(policies, p => p.status, p => p.premiumCents);
      this.claimStatus = tally(claims, c => c.status, c => c.reserveCents);
      const bound = policies.filter(p => p.status === 'bound').reduce((s, p) => s + p.premiumCents, 0);
      this.ratio = lossRatio(claims.reduce((s, c) => s + c.paidCents, 0), bound);
      this.generatedAt = new Date().toISOString();
    }, e => this.state.fail(e.message));
  }

  download(): void {
    const blob = new Blob([this.csv], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'policies.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
