import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ViewState } from '../../core/view-state';
import { checkPassword } from '../../core/password-rules';

@Component({
  selector: 'app-password',
  template: `
  <h2>Change password</h2>
  <app-state [state]="state"></app-state>
  <form [formGroup]="form" (ngSubmit)="submit()">
    <label>Current password <input type="password" formControlName="oldPassword" autocomplete="current-password"></label>
    <label>New password <input type="password" formControlName="newPassword" autocomplete="new-password"></label>
    <label>Repeat new password <input type="password" formControlName="repeat" autocomplete="new-password"></label>
    <ul><li *ngFor="let h of hints()">{{ h }}</li></ul>
    <button type="submit" [disabled]="form.invalid || state.busy">Change password</button>
  </form>`
})
export class PasswordComponent {
  state = new ViewState();
  form: FormGroup;

  constructor(fb: FormBuilder, private api: ApiService, private session: SessionService) {
    this.form = fb.group({ oldPassword: ['', Validators.required], newPassword: ['', Validators.required], repeat: ['', Validators.required] });
  }

  hints(): string[] {
    const v = this.form.value;
    const out = v.newPassword ? checkPassword(v.newPassword, this.session.user ? this.session.user.username : '') : [];
    if (v.repeat && v.repeat !== v.newPassword) { out.push('Repeated password does not match'); }
    return out;
  }

  submit(): void {
    const v = this.form.value;
    if (this.hints().length) { this.state.fail(this.hints().join('; ')); return; }
    this.state.submit(this.api.changePassword(v.oldPassword, v.newPassword), 'Password changed', () => this.form.reset({ oldPassword: '', newPassword: '', repeat: '' }));
  }
}
