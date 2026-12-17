import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './core/session.service';
import { ApiService } from './core/api.service';
import { MENU, visibleMenu } from './core/helpers';
import { MenuItem } from './core/models';
import { IdleService } from './core/idle.service';

@Component({
  selector: 'app-root',
  template: `
  <header><strong>Property Insurance Demo</strong> <small>(synthetic data, Angular 4)</small>
    <nav *ngIf="session.isLoggedIn">
      <a *ngFor="let m of menu" [routerLink]="m.path" routerLinkActive="active">{{ m.label }}</a>
      <a routerLink="/password" routerLinkActive="active">Password</a>
      <span>{{ session.user?.fullName }} ({{ session.user?.role }})</span>
      <button (click)="logout()">Sign out</button>
    </nav></header>
  <app-overlays></app-overlays>
  <main><router-outlet></router-outlet></main>`
})
export class AppComponent {
  get menu(): MenuItem[] { return visibleMenu(MENU, this.session.user ? this.session.user.role : null); }

  constructor(public session: SessionService, private api: ApiService, private router: Router, private idle: IdleService) {
    this.session.changes$.subscribe(u => u ? this.idle.start() : this.idle.stop());
  }
  logout(): void {
    const done = () => { this.session.clear(); this.router.navigate(['/login']); };
    this.api.logout().subscribe(done, done);
  }
}
