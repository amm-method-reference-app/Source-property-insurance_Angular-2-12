import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ViewState } from '../../core/view-state';
import { DashCard, dashboardCards } from '../../core/dashboard';

@Component({
  selector: 'app-dashboard',
  template: `
  <h2>Dashboard</h2>
  <p *ngIf="session.user">Signed in as {{ session.user.fullName }} ({{ session.user.role }}).</p>
  <app-state [state]="state"></app-state>
  <ul class="cards" *ngIf="cards.length">
    <li *ngFor="let c of cards"><a [routerLink]="c.link"><strong>{{ c.value }}</strong><br>{{ c.label }}</a></li>
  </ul>
  <button type="button" (click)="load()" [disabled]="state.loading">Refresh</button>`
})
export class DashboardComponent implements OnInit {
  state = new ViewState();
  cards: DashCard[] = [];
  constructor(private api: ApiService, public session: SessionService) {}
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.dashboard(), d => this.cards = dashboardCards(d)); }
}
