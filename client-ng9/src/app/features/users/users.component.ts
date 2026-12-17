import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { UserRow } from '../../core/models';
import { passwordProblems } from '../../core/helpers';

@Component({
  selector: 'app-users',
  template: `
  <h2>User administration</h2>
  <app-loading [active]="state.loading"></app-loading>
  <table *ngIf="rows.length"><tr><th>User</th><th>Name</th><th>Role</th><th>Active</th><th>Locked until</th><th>Reset password</th><th></th></tr>
    <tr *ngFor="let u of rows"><td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td><td>{{ u.active ? 'yes' : 'no' }}</td><td>{{ u.lockedUntil }}</td>
      <td><input #pw type="password" size="12" placeholder="new password" autocomplete="new-password">
        <button (click)="reset(u, pw.value); pw.value=''" [disabled]="state.busy">Reset</button></td>
      <td><button (click)="toggle(u)" [disabled]="state.busy || u.id === selfId">{{ u.active ? 'Disable' : 'Enable' }}</button></td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class UsersComponent implements OnInit {
  state = new ActionState();
  rows: UserRow[] = [];
  constructor(private api: ApiService, private session: SessionService) {}
  get selfId(): number { return this.session.user ? this.session.user.id : -1; }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.users(), r => this.rows = r); }

  toggle(u: UserRow): void {
    this.state.run(this.api.setUserActive(u.id, !u.active), u.username + (u.active ? ' disabled' : ' enabled'), () => this.load());
  }

  reset(u: UserRow, password: string): void {
    const problems = passwordProblems(password, u.username);
    if (problems.length) { this.state.show('Password needs: ' + problems.join(', '), 'error'); return; }
    this.state.run(this.api.resetPassword(u.id, password), 'Password reset for ' + u.username);
  }
}
