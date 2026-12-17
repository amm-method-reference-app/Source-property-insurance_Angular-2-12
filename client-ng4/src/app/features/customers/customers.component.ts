import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { CustomerRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { SortDir, matchesText, nextDir, paginate, sortBy } from '../../core/helpers';

@Component({
  selector: 'app-customers',
  template: `
  <h2>Customers</h2>
  <form (ngSubmit)="search()"><input name="q" [(ngModel)]="q" placeholder="Search name or email"><button [disabled]="state.busy">Search</button></form>
  <label>Narrow results <input name="narrow" [(ngModel)]="narrow" (input)="page = 0" placeholder="Filter this list"></label>
  <app-loading [active]="state.busy"></app-loading>
  <p *ngIf="!shown.length && !state.busy">No customers match.</p>
  <table *ngIf="shown.length">
    <tr><th app-sort key="id" label="ID" [active]="sortKey" [dir]="dir" (sort)="sortOn($event)"></th>
      <th app-sort key="fullName" label="Name" [active]="sortKey" [dir]="dir" (sort)="sortOn($event)"></th>
      <th app-sort key="email" label="Email" [active]="sortKey" [dir]="dir" (sort)="sortOn($event)"></th></tr>
    <tr *ngFor="let r of pageRows"><td>{{ r.id }}</td><td><a [routerLink]="['/customers', r.id]">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr></table>
  <p>{{ shown.length }} of {{ rows.length }} shown</p>
  <app-pager [page]="page" [total]="shown.length" [size]="pageSize" (pageChange)="page = $event"></app-pager>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>
  <p><a routerLink="/customers/new" *ngIf="canWrite">New customer</a></p>`
})
export class CustomersComponent implements OnInit {
  q = '';
  narrow = '';
  rows: CustomerRow[] = [];
  sortKey = 'id';
  dir: SortDir = 'asc';
  page = 0;
  readonly pageSize = 15;
  state = new BusyTracker();
  constructor(private api: ApiService, private session: SessionService) {}

  get canWrite(): boolean { return this.session.can('admin', 'underwriter', 'agent'); }
  get shown(): CustomerRow[] {
    const f = this.rows.filter(r => matchesText([r.fullName, r.email, String(r.id)], this.narrow));
    return sortBy(f, this.sortKey as keyof CustomerRow, this.dir);
  }
  get pageRows(): CustomerRow[] { return paginate(this.shown, this.page, this.pageSize); }

  ngOnInit(): void { this.search(); }

  search(): void { this.page = 0; this.state.run(() => this.api.customers(this.q), r => { this.rows = r; }); }

  sortOn(key: string): void { this.dir = nextDir(this.sortKey, key, this.dir); this.sortKey = key; }
}
