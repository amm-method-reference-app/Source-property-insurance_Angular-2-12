import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { UserRow } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { checkPassword } from '../../core/password-rules';
import { formatTimestamp } from '../../core/dates';

@Component({
  selector: 'app-users',
  template: `
  <h2>User administration</h2>
  <app-state [state]="state"></app-state>
  <label>Search <input [(ngModel)]="table.text"></label>
  <table *ngIf="table.view().total">
    <tr><th (click)="table.sortBy('username')">User{{ table.indicator('username') }}</th><th>Name</th>
      <th (click)="table.sortBy('role')">Role{{ table.indicator('role') }}</th><th>Status</th><th>Actions</th></tr>
    <tr *ngFor="let u of table.view().items">
      <td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td>
      <td>{{ u.active ? 'active' : 'disabled' }}<span *ngIf="u.lockedUntil"> (locked until {{ stamp(u.lockedUntil) }})</span></td>
      <td><button type="button" (click)="toggle(u)" [disabled]="state.busy || isSelf(u)">{{ u.active ? 'Disable' : 'Enable' }}</button>
        <button type="button" (click)="picked = u; newPassword = ''">Reset password</button></td></tr>
  </table>
  <app-pager [table]="table"></app-pager>
  <form *ngIf="picked" (ngSubmit)="reset()">
    <h3>Reset password for {{ picked.username }}</h3>
    <label>New password <input type="password" name="pw" [(ngModel)]="newPassword" autocomplete="new-password"></label>
    <button type="submit" [disabled]="state.busy">Set password</button>
    <button type="button" (click)="picked = null">Cancel</button>
  </form>`
})
export class UsersComponent implements OnInit {
  state = new ViewState();
  table = new TableView<UserRow>(['username', 'fullName', 'role'], 10);
  picked: UserRow | null = null;
  newPassword = '';

  constructor(private api: ApiService, private session: SessionService) {}

  ngOnInit(): void { this.load(); }
  stamp(v: string): string { return formatTimestamp(v); }
  isSelf(u: UserRow): boolean { return !!this.session.user && this.session.user.username === u.username; }
  load(): void { this.state.load(this.api.users(), rows => this.table.setRows(rows)); }

  toggle(u: UserRow): void {
    this.state.submit(this.api.setUserActive(u.id, !u.active), u.username + (u.active ? ' disabled' : ' enabled'), () => this.load());
  }

  reset(): void {
    if (!this.picked) { return; }
    const problems = checkPassword(this.newPassword, this.picked.username);
    if (problems.length) { this.state.fail(problems.join('; ')); return; }
    const name = this.picked.username;
    this.state.submit(this.api.resetPassword(this.picked.id, this.newPassword), 'Password reset for ' + name,
      () => { this.picked = null; this.newPassword = ''; });
  }
}
