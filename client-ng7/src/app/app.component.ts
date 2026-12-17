import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './core/session.service';
import { visibleMenu, MenuItem } from './core/menu';
import { ApiService } from './core/api.service';

@Component({
  selector: 'app-root',
  template: `
  <header><strong>Property Insurance Demo</strong> <small>(synthetic data, Angular 7)</small>
    <nav *ngIf="session.isLoggedIn">
      <a *ngFor="let m of menu()" [routerLink]="m.path" routerLinkActive="active">{{ m.label }}</a>
      <span>{{ session.user?.fullName }} ({{ session.user?.role }})</span>
      <button (click)="logout()">Sign out</button>
    </nav></header>
  <main><router-outlet></router-outlet></main>`
})
export class AppComponent {
  constructor(public session: SessionService, private api: ApiService, private router: Router) {}
  menu(): MenuItem[] { return visibleMenu(this.session.user ? this.session.user.role : null); }

  logout(): void {
    const done = () => { this.session.clear(); this.router.navigate(['/login']); };
    this.api.logout().subscribe(done, done);
  }
}
