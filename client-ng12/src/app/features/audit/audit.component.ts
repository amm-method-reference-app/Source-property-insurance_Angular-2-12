import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { BaseView } from '../../core/base-view';
import { AuditRow } from '../../core/models';
import { Page, filterAudit, paginate } from '../../core/workflow';

@Component({
  selector: 'app-audit',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Audit log</h2>
  <form [formGroup]="form" (ngSubmit)="search()">
    <input formControlName="username" placeholder="Username (optional)">
    <button type="submit" [disabled]="loading">Search</button>
  </form>
  <form [formGroup]="narrow" *ngIf="searched">
    <label>Action contains <input formControlName="action" (input)="apply(1)"></label>
    <label>Outcome
      <select formControlName="outcome" (change)="apply(1)"><option value="">any</option><option value="ok">ok</option><option value="denied">denied</option><option value="failed">failed</option></select>
    </label>
  </form>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="search()"></app-load-state>
  <p *ngIf="searched && !loading && view.total === 0">No audit entries.</p>
  <table *ngIf="view.total > 0">
    <tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>
    <tr *ngFor="let r of view.items"><td>{{ r.at }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr>
  </table>
  <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="apply($event)"></app-pager>`
})
export class AuditComponent extends BaseView {
  readonly form = new FormGroup({ username: new FormControl('') });
  readonly narrow = new FormGroup({ action: new FormControl(''), outcome: new FormControl('') });
  view: Page<AuditRow> = paginate([], 1, 25);
  searched = false;
  private rows: AuditRow[] = [];

  constructor(private api: ApiService, cdr: ChangeDetectorRef) { super(cdr); }

  search(): void {
    this.searched = true;
    this.fetch(this.api.audit(String(this.form.getRawValue().username)), r => { this.rows = r; this.apply(1); });
  }

  apply(page: number): void {
    const q = this.narrow.getRawValue();
    this.view = paginate(filterAudit(this.rows, { outcome: String(q.outcome), action: String(q.action) }), page, 25);
    this.cdr.markForCheck();
  }
}
