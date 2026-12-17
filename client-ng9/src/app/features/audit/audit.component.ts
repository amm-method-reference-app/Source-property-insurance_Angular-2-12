import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { AuditRow } from '../../core/models';

@Component({
  selector: 'app-audit',
  template: `
  <h2>Audit log</h2>
  <form (ngSubmit)="search()"><input name="u" [(ngModel)]="username" placeholder="Username (optional)"><button>Search</button></form>
  <p *ngIf="searched && !rows.length">No audit entries.</p>
  <table *ngIf="rows.length"><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>
    <tr *ngFor="let r of rows"><td>{{ r.at }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr></table>
  <app-notice [message]="error"></app-notice>`
})
export class AuditComponent {
  username = '';
  rows: AuditRow[] = [];
  searched = false;
  error = '';
  constructor(private api: ApiService) {}
  search(): void {
    this.api.audit(this.username).subscribe(r => { this.rows = r; this.searched = true; this.error = ''; }, e => { this.error = e.message; });
  }
}
