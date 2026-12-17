import { ChangeDetectionStrategy, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';

@Component({
  selector: 'app-login',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Sign in</h2>
  <form [formGroup]="form" (ngSubmit)="submit()" autocomplete="off">
    <label>Username <input formControlName="username" required></label>
    <label>Password <input formControlName="password" type="password" required></label>
    <button type="submit" [disabled]="busy || form.invalid">{{ busy ? 'Signing in...' : 'Sign in' }}</button>
  </form>
  <app-notice [message]="error"></app-notice>`
})
export class LoginComponent {
  readonly form = new FormGroup({
    username: new FormControl('', [Validators.required]),
    password: new FormControl('', [Validators.required])
  });
  busy = false;
  error = '';

  constructor(private api: ApiService, private session: SessionService, private router: Router) {}

  submit(): void {
    if (this.busy || this.form.invalid) { return; }
    this.busy = true;
    this.error = '';
    const { username, password } = this.form.getRawValue();
    this.api.login(username as string, password as string).subscribe({
      next: r => {
        this.session.start(r.token, r.user);
        this.form.get('password')!.reset('');
        void this.router.navigateByUrl('/dashboard');
      },
      error: (e: Error) => { this.error = e.message; this.busy = false; this.form.get('password')!.reset(''); },
      complete: () => { this.busy = false; }
    });
  }
}
