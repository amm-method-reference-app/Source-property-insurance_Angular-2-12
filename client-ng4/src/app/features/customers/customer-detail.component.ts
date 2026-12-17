import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CustomerDetail } from '../../core/models';
import { BusyTracker } from '../../shared/busy';

@Component({
  selector: 'app-customer-detail',
  template: `
  <app-loading [active]="state.busy"></app-loading>
  <div *ngIf="c">
    <h2>{{ c.fullName }}</h2>
    <p>{{ c.email }} <span *ngIf="c.phone">&middot; {{ c.phone }}</span></p>
    <h3>Properties</h3>
    <table><tr><th>ID</th><th>Address</th><th>Type</th><th>Built</th><th></th></tr>
      <tr *ngFor="let p of c.properties"><td>{{ p.id }}</td><td>{{ p.address }}</td><td>{{ p.propertyType }}</td><td>{{ p.yearBuilt }}</td>
        <td><a routerLink="/policies" [queryParams]="{ propertyId: p.id }">Quote</a></td></tr></table>
    <h3>Policies</h3>
    <p *ngIf="!c.policies.length">No policies yet.</p>
    <table *ngIf="c.policies.length"><tr><th>Policy</th><th>Status</th><th>Term</th><th>Premium</th></tr>
      <tr *ngFor="let p of c.policies"><td><a [routerLink]="['/policies', p.id]">{{ p.policyNo }}</a></td>
        <td [class]="p.status | statusClass">{{ p.status }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td><td>{{ p.premiumCents | money }}</td></tr></table>
    <app-document-list entity="customer" [entityId]="c.id"></app-document-list>
  </div>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>
  <p><a routerLink="/customers">Back to customers</a></p>`
})
export class CustomerDetailComponent implements OnInit {
  c: CustomerDetail | null = null;
  state = new BusyTracker();
  constructor(private api: ApiService, private route: ActivatedRoute) {}
  ngOnInit(): void {
    this.route.params.subscribe(p => {
      const id = Number(p['id']);
      this.state.run(() => this.api.customer(id), c => { this.c = c; });
    });
  }
}
