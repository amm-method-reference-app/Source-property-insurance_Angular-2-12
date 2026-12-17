import { ChangeDetectionStrategy, ChangeDetectorRef, Component } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { BaseView } from '../../core/base-view';
import { passwordProblems } from '../../core/workflow';

@Component({
  selector: 'app-account',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Change password</h2>
  <form [formGroup]="form" (ngSubmit)="submit()">
    <label>Current password <input type="password" formControlName="oldPassword" autocomplete="current-password"></label>
    <label>New password <input type="password" formControlName="newPassword" autocomplete="new-password"></label>
    <label>Confirm <input type="password" formControlName="confirm" autocomplete="new-password"></label>
    <button type="submit" [disabled]="busy || form.invalid">Change password</button>
  </form>
  <ul><li *ngFor="let p of problems">{{ p }}</li></ul>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class AccountComponent extends BaseView {
  readonly form = new FormGroup({
    oldPassword: new FormControl('', [Validators.required]),
    newPassword: new FormControl('', [Validators.required]),
    confirm: new FormControl('', [Validators.required])
  });
  problems: string[] = [];

  constructor(private api: ApiService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.form.valueChanges.subscribe(() => { this.problems = this.check(); cdr.markForCheck(); });
  }

  private check(): string[] {
    const v = this.form.getRawValue();
    return v.newPassword ? passwordProblems(v.newPassword, v.confirm, v.oldPassword) : [];
  }

  submit(): void {
    this.problems = this.check();
    if (this.problems.length > 0) { return; }
    const v = this.form.getRawValue();
    this.act(this.api.changePassword(v.oldPassword, v.newPassword), () => {
      this.show('Password changed', 'ok');
      this.form.reset({ oldPassword: '', newPassword: '', confirm: '' });
    });
  }
}
