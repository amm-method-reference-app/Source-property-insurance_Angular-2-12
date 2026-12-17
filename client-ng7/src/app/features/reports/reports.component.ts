import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';

@Component({
  selector: 'app-reports',
  template: `
  <h2>Reports</h2>
  <button (click)="run()" [disabled]="busy">Generate policy report</button>
  <p *ngIf="generatedAt">Generated {{ generatedAt }}</p>
  <pre *ngIf="csv">{{ csv }}</pre>
  <button *ngIf="csv" (click)="download()">Download CSV</button>
  <app-notice [message]="error"></app-notice>`
})
export class ReportsComponent {
  csv = '';
  generatedAt = '';
  error = '';
  busy = false;
  constructor(private api: ApiService) {}

  run(): void {
    this.busy = true;
    this.api.policiesCsv().subscribe(
      t => { this.csv = t; this.generatedAt = new Date().toISOString(); this.busy = false; },
      e => { this.error = e.message; this.busy = false; });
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
