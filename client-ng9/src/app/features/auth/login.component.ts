import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';

@Component({
  selector: 'app-login',
  template: `
  <h2>Sign in</h2>
  <form (ngSubmit)="submit()" #f="ngForm" autocomplete="off">
    <label>Username <input name="username" [(ngModel)]="username" required autofocus></label>
    <label>Password <input name="password" type="password" [(ngModel)]="password" required></label>
    <button type="submit" [disabled]="busy || !f.valid">{{ busy ? 'Signing in...' : 'Sign in' }}</button>
  </form>
  <app-notice [message]="error"></app-notice>`
})
export class LoginComponent {
  username = '';
  password = '';
  busy = false;
  error = '';

  constructor(private api: ApiService, private session: SessionService, private router: Router) {}

  submit(): void {
    if (this.busy) { return; } // duplicate-submission guard
    this.busy = true;
    this.error = '';
    this.api.login(this.username, this.password).subscribe(
      r => { this.session.start(r.token, r.user); this.password = ''; this.router.navigate(['/dashboard']); },
      e => { this.error = e.message; this.busy = false; this.password = ''; },
      () => { this.busy = false; }
    );
  }
}
