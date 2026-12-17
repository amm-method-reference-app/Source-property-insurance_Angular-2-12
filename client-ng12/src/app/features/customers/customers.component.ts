import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { CustomerRow } from '../../core/models';
import { hasPermission } from '../../core/permissions';
import { Page, paginate } from '../../core/workflow';

@Component({
  selector: 'app-customers',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Customers</h2>
  <form [formGroup]="search" (ngSubmit)="load()">
    <input formControlName="q" placeholder="Name or email">
    <button type="submit" [disabled]="loading">Search</button>
  </form>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <p *ngIf="!loading && !loadError && view.total === 0">No customers match.</p>
  <table *ngIf="view.total > 0">
    <tr><th>ID</th><th>Name</th><th>Email</th></tr>
    <tr *ngFor="let r of view.items"><td>{{ r.id }}</td><td><a [routerLink]="[r.id]">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr>
  </table>
  <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="goto($event)"></app-pager>
  <p><a routerLink="/customers/new" *ngIf="canWrite">New customer</a></p>`
})
export class CustomersComponent extends BaseView implements OnInit {
  readonly search = new FormGroup({ q: new FormControl('') });
  readonly canWrite: boolean;
  view: Page<CustomerRow> = paginate([], 1, 15);
  private rows: CustomerRow[] = [];

  constructor(private api: ApiService, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.canWrite = hasPermission(session.user ? session.user.role : null, 'customer.write');
  }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.fetch(this.api.customers(String(this.search.getRawValue().q)), r => { this.rows = r; this.goto(1); });
  }

  goto(page: number): void { this.view = paginate(this.rows, page, 15); this.cdr.markForCheck(); }
}
