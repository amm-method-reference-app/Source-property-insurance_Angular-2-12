import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { Dashboard } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  template: `
  <h2>Dashboard</h2>
  <app-loading [active]="state.loading"></app-loading>
  <section class="tiles" *ngIf="data">
    <a class="tile" routerLink="/customers"><b>{{ data.customers }}</b> customers</a>
    <a class="tile" routerLink="/policies"><b>{{ data.boundPolicies }}</b> bound policies</a>
    <a class="tile" routerLink="/policies"><b>{{ data.referredPolicies }}</b> awaiting referral</a>
    <a class="tile" routerLink="/claims"><b>{{ data.openClaims }}</b> open claims</a>
    <a class="tile" routerLink="/billing"><b>{{ data.outstandingCents | cents }}</b> outstanding premium</a>
    <a class="tile" routerLink="/tasks"><b>{{ data.openTasks }}</b> open tasks</a>
  </section>
  <button (click)="load()" [disabled]="state.loading">Refresh</button>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class DashboardComponent implements OnInit {
  state = new ActionState();
  data: Dashboard | null = null;
  constructor(private api: ApiService) {}
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.dashboard(), d => this.data = d); }
}
