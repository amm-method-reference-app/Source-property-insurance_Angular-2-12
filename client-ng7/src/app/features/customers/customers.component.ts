import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { CustomerRow } from '../../core/models';

@Component({
  selector: 'app-customers',
  template: `
  <h2>Customers</h2>
  <form (ngSubmit)="search()"><input name="q" [(ngModel)]="q" placeholder="Name or email"><button>Search</button></form>
  <p *ngIf="!rows.length && !loading">No customers match.</p>
  <table *ngIf="rows.length"><tr><th>ID</th><th>Name</th><th>Email</th></tr>
    <tr *ngFor="let r of rows"><td>{{ r.id }}</td><td><a [routerLink]="['/customers', r.id]">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr></table>
  <app-notice [message]="error"></app-notice>
  <p><a routerLink="/customers/new" *ngIf="canWrite">New customer</a></p>`
})
export class CustomersComponent implements OnInit {
  q = '';
  rows: CustomerRow[] = [];
  loading = false;
  error = '';
  constructor(private api: ApiService, private session: SessionService) {}
  get canWrite(): boolean { return this.session.can('admin', 'underwriter', 'agent'); }
  ngOnInit(): void { this.search(); }
  search(): void {
    this.loading = true;
    this.error = '';
    this.api.customers(this.q).subscribe(
      r => { this.rows = r; this.loading = false; },
      e => { this.error = e.message; this.loading = false; });
  }
}
