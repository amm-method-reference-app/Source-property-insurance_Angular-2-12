import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { Dashboard, TaskRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { sortTasks } from '../../core/helpers';

@Component({
  selector: 'app-dashboard',
  template: `
  <h2>Dashboard</h2>
  <app-loading [active]="state.busy"></app-loading>
  <div *ngIf="data" class="cards">
    <a class="card" routerLink="/customers">Customers<b>{{ data.customers }}</b></a>
    <a class="card" routerLink="/policies">Bound policies<b>{{ data.boundPolicies }}</b></a>
    <a class="card" routerLink="/policies" [queryParams]="{ status: 'referred' }">Referred<b>{{ data.referredPolicies }}</b></a>
    <a class="card" routerLink="/claims">Open claims<b>{{ data.openClaims }}</b></a>
    <a class="card" routerLink="/billing">Outstanding<b>{{ data.outstandingCents | money }}</b></a>
    <a class="card" routerLink="/tasks">Open tasks<b>{{ data.openTasks }}</b></a>
  </div>
  <h3>My open tasks</h3>
  <p *ngIf="!myTasks.length">You have no open tasks.</p>
  <ul><li *ngFor="let t of myTasks">{{ t.title }} <small *ngIf="t.dueDate">due {{ t.dueDate }}</small></li></ul>
  <button type="button" (click)="load()" [disabled]="state.busy">Refresh</button>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class DashboardComponent implements OnInit {
  data: Dashboard | null = null;
  myTasks: TaskRow[] = [];
  state = new BusyTracker();

  constructor(private api: ApiService, public session: SessionService) {}

  ngOnInit(): void { this.load(); }

  load(): void {
    this.state.run(() => this.api.dashboard(), d => { this.data = d; this.loadTasks(); });
  }

  private loadTasks(): void {
    this.api.tasks(true).subscribe(
      rows => { this.myTasks = sortTasks(rows).filter(t => t.status === 'open').slice(0, 5); },
      e => this.state.fail(e.message));
  }
}
