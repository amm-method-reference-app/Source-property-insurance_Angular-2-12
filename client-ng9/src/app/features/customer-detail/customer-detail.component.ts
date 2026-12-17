import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { CustomerDetail } from '../../core/models';
import { parseId } from '../../core/helpers';

@Component({
  selector: 'app-customer-detail',
  template: `
  <app-loading [active]="state.loading"></app-loading>
  <section *ngIf="c">
    <h2>{{ c.fullName }}</h2>
    <p>{{ c.email }} | {{ c.phone }} | <a [routerLink]="['/documents', 'customer', c.id]">Documents</a></p>
    <h3>Properties</h3>
    <table><tr><th>ID</th><th>Address</th><th>Type</th><th>Built</th></tr>
      <tr *ngFor="let pr of c.properties"><td>{{ pr.id }}</td><td>{{ pr.address }}</td><td>{{ pr.propertyType }}</td><td>{{ pr.yearBuilt }}</td></tr></table>
    <h3>Policies</h3>
    <p *ngIf="!c.policies.length">None.</p>
    <table *ngIf="c.policies.length"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th>Term</th></tr>
      <tr *ngFor="let p of c.policies"><td><a [routerLink]="['/policy', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td>
        <td>{{ p.coverageLimitCents | cents }}</td><td>{{ p.premiumCents | cents }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td></tr></table>
  </section>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class CustomerDetailComponent implements OnInit {
  state = new ActionState();
  c: CustomerDetail | null = null;
  constructor(private route: ActivatedRoute, private api: ApiService) {}
  ngOnInit(): void {
    this.route.paramMap.subscribe(m => {
      const id = parseId(m.get('id'));
      if (id === null) { this.state.show('Unknown customer', 'error'); return; }
      this.state.load(this.api.customer(id), c => this.c = c);
    });
  }
}
