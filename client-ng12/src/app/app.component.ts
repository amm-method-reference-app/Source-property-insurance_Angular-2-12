import { ChangeDetectionStrategy, Component } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { SessionService } from './core/session.service';
import { ApiService } from './core/api.service';
import { MenuItem, menuFor } from './core/permissions';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <header>
    <strong>Property Insurance Demo</strong> <small>(synthetic data, Angular 12)</small>
    <nav *ngIf="menu$ | async as items">
      <a *ngFor="let m of items" [routerLink]="m.path" routerLinkActive="active">{{ m.label }}</a>
      <span>{{ session.user?.fullName }} ({{ session.user?.role }})</span>
      <button type="button" (click)="logout()">Sign out</button>
    </nav>
  </header>
  <main><router-outlet></router-outlet></main>`
})
export class AppComponent {
  // Async pipe keeps the OnPush shell in step with sign-in and sign-out.
  readonly menu$: Observable<MenuItem[] | null>;

  constructor(public session: SessionService, private api: ApiService, private router: Router) {
    this.menu$ = session.user$.pipe(map(u => (u ? menuFor(u.role) : null)));
  }

  logout(): void {
    const done = (): void => { this.session.clear(); void this.router.navigateByUrl('/login'); };
    this.api.logout().subscribe({ next: done, error: done });
  }
}
