import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { BusyTracker } from '../../shared/busy';
import { passwordProblem } from '../../core/helpers';

@Component({
  selector: 'app-change-password',
  template: `
  <h2>Change password</h2>
  <form (ngSubmit)="submit()">
    <label>Current <input type="password" name="old" [(ngModel)]="oldPw" autocomplete="current-password"></label>
    <label>New <input type="password" name="new" [(ngModel)]="newPw" autocomplete="new-password"></label>
    <label>Repeat <input type="password" name="rep" [(ngModel)]="repeat" autocomplete="new-password"></label>
    <button [disabled]="state.busy || !oldPw || !!problem">Change password</button>
    <small>{{ problem }}</small>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class ChangePasswordComponent {
  oldPw = '';
  newPw = '';
  repeat = '';
  state = new BusyTracker();
  constructor(private api: ApiService) {}
  get problem(): string | null { return passwordProblem(this.newPw, this.repeat); }
  submit(): void {
    this.state.run(() => this.api.changePassword(this.oldPw, this.newPw),
      () => { this.oldPw = ''; this.newPw = ''; this.repeat = ''; }, () => 'Password changed');
  }
}
