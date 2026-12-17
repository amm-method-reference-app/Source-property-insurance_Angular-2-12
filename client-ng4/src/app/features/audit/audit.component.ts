import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuditRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { toCsv } from '../../core/csv';
import { auditCsvRows, paginate, sortBy } from '../../core/helpers';

@Component({
  selector: 'app-audit',
  template: `
  <h2>Audit log</h2>
  <form (ngSubmit)="search()"><input name="u" [(ngModel)]="username" placeholder="Username (optional)"><button [disabled]="state.busy">Search</button>
    <label>Outcome <select name="o" [(ngModel)]="outcome" (change)="page = 0"><option value="">All</option><option value="ok">ok</option><option value="denied">denied</option><option value="error">error</option></select></label></form>
  <app-loading [active]="state.busy"></app-loading>
  <p *ngIf="searched && !shown.length">No audit entries.</p>
  <table *ngIf="shown.length"><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>
    <tr *ngFor="let r of pageRows"><td>{{ r.at | dateTime }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr></table>
  <app-pager [page]="page" [total]="shown.length" [size]="pageSize" (pageChange)="page = $event"></app-pager>
  <button type="button" *ngIf="shown.length" (click)="download()">Download CSV</button>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class AuditComponent {
  username = '';
  outcome = '';
  rows: AuditRow[] = [];
  searched = false;
  page = 0;
  readonly pageSize = 25;
  state = new BusyTracker();
  constructor(private api: ApiService) {}

  get shown(): AuditRow[] { return sortBy(this.rows.filter(r => !this.outcome || r.outcome === this.outcome), 'id', 'desc'); }
  get pageRows(): AuditRow[] { return paginate(this.shown, this.page, this.pageSize); }

  search(): void {
    this.page = 0;
    this.state.run(() => this.api.audit(this.username), r => { this.rows = r; this.searched = true; });
  }

  download(): void {
    const csv = toCsv(['When', 'User', 'Action', 'Entity', 'Outcome'], auditCsvRows(this.shown));
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    a.download = 'audit.csv';
    a.click();
    URL.revokeObjectURL(a.href);
  }
}
