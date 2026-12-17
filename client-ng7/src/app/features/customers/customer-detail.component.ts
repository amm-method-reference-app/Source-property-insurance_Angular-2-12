import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { CustomerDetail } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { formatCents } from '../../core/money';

@Component({
  selector: 'app-customer-detail',
  template: `
  <p><a routerLink="/customers">Back to customers</a></p>
  <app-state [state]="state"></app-state>
  <section *ngIf="c">
    <h2>{{ c.fullName }}</h2>
    <p>Email {{ c.email || 'none' }}; phone {{ c.phone || 'none' }}</p>
    <h3>Properties</h3>
    <ul><li *ngFor="let pr of c.properties">{{ pr.address }} ({{ pr.propertyType }}, built {{ pr.yearBuilt }}, id {{ pr.id }})</li></ul>
    <h3>Policies</h3>
    <p *ngIf="!c.policies.length">None.</p>
    <table *ngIf="c.policies.length"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th>Term</th></tr>
      <tr *ngFor="let p of c.policies"><td><a [routerLink]="['/policies', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td>
        <td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td></tr></table>
  </section>`
})
export class CustomerDetailComponent implements OnInit {
  state = new ViewState();
  c: CustomerDetail | null = null;
  constructor(private route: ActivatedRoute, private api: ApiService) {}
  money(v: number): string { return formatCents(v); }
  ngOnInit(): void {
    this.state.load(this.api.customer(Number(this.route.snapshot.paramMap.get('id'))), d => this.c = d);
  }
}
