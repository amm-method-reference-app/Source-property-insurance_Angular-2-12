import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { BaseView } from '../../core/base-view';
import { formatCents } from '../../core/money';
import { PolicyReport, summarizePolicyCsv } from '../../core/report-summary';
import { Page, paginate } from '../../core/workflow';

@Component({
  selector: 'app-reports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Reports</h2>
  <button type="button" (click)="run()" [disabled]="busy">Generate policy report</button>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="run()"></app-load-state>
  <ng-container *ngIf="report as r">
    <p>Generated {{ generatedAt }}<span *ngIf="r.skipped > 0"> &middot; {{ r.skipped }} row(s) skipped (unreadable amounts)</span></p>
    <table>
      <tr><th>Status</th><th>Policies</th><th>Coverage</th><th>Premium</th></tr>
      <tr *ngFor="let t of r.totals">
        <td>{{ t.status }}</td><td>{{ t.policies }}</td><td>{{ money(t.coverageCents) }}</td><td>{{ money(t.premiumCents) }}</td>
      </tr>
    </table>
    <h3>Rows</h3>
    <table>
      <tr><th *ngFor="let h of r.header">{{ h }}</th></tr>
      <tr *ngFor="let row of view.items"><td *ngFor="let cell of row">{{ cell }}</td></tr>
    </table>
    <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="goto($event)"></app-pager>
    <button type="button" (click)="download()">Download CSV</button>
  </ng-container>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class ReportsComponent extends BaseView {
  report: PolicyReport | null = null;
  view: Page<string[]> = paginate([], 1, 20);
  generatedAt = '';
  private csv = '';

  constructor(private api: ApiService, cdr: ChangeDetectorRef) { super(cdr); }

  money(c: number): string { return formatCents(c); }

  run(): void {
    this.fetch(this.api.policiesCsv(), text => {
      this.csv = text;
      this.report = summarizePolicyCsv(text);
      this.view = paginate(this.report.rows, 1, 20);
      this.generatedAt = new Date().toISOString();
    });
  }

  goto(page: number): void {
    if (this.report) { this.view = paginate(this.report.rows, page, 20); this.cdr.markForCheck(); }
  }

  download(): void {
    const url = URL.createObjectURL(new Blob([this.csv], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'policies.csv';
    a.click();
    URL.revokeObjectURL(url);
  }
}
