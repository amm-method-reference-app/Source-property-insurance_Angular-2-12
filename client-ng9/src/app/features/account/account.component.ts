import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { passwordProblems } from '../../core/helpers';

@Component({
  selector: 'app-account',
  template: `
  <h2>My account</h2>
  <p>{{ session.user?.fullName }} ({{ session.user?.username }}), role {{ session.user?.role }}</p>
  <form [formGroup]="form" (ngSubmit)="change()">
    <label>Current password <input type="password" formControlName="oldPassword" autocomplete="current-password"></label>
    <label>New password <input type="password" formControlName="newPassword" autocomplete="new-password"></label>
    <label>Repeat new password <input type="password" formControlName="repeat" autocomplete="new-password"></label>
    <ul *ngIf="problems.length"><li *ngFor="let p of problems">{{ p }}</li></ul>
    <button [disabled]="form.invalid || problems.length > 0 || state.busy">Change password</button>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class AccountComponent {
  state = new ActionState();
  form: FormGroup;
  constructor(fb: FormBuilder, private api: ApiService, public session: SessionService) {
    this.form = fb.group({
      oldPassword: ['', Validators.required],
      newPassword: ['', Validators.required],
      repeat: ['', Validators.required]
    });
  }

  get problems(): string[] {
    const v = this.form.value;
    const out = v.newPassword ? passwordProblems(v.newPassword, this.session.user ? this.session.user.username : '') : [];
    if (v.repeat && v.repeat !== v.newPassword) { out.push('repeat must match'); }
    return out;
  }

  change(): void {
    const v = this.form.value;
    this.state.run(this.api.changePassword(v.oldPassword, v.newPassword), 'Password changed', () => this.form.reset());
  }
}
