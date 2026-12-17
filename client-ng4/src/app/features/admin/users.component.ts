import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { UserRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { passwordProblem } from '../../core/helpers';

@Component({
  selector: 'app-users',
  template: `
  <h2>Users</h2>
  <app-loading [active]="state.busy"></app-loading>
  <table><tr><th>User</th><th>Name</th><th>Role</th><th>State</th><th>Actions</th></tr>
    <tr *ngFor="let u of rows"><td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td>
      <td>{{ u.active ? 'active' : 'disabled' }}<span *ngIf="u.lockedUntil"> (locked)</span></td>
      <td><button type="button" (click)="toggle(u)" [disabled]="state.busy || isSelf(u)">{{ u.active ? 'Disable' : 'Enable' }}</button>
        <button type="button" (click)="select(u)" [disabled]="state.busy">Reset password</button></td></tr></table>
  <form *ngIf="target" (ngSubmit)="reset()">
    <h3>Reset password for {{ target.username }}</h3>
    <input type="password" name="pw" [(ngModel)]="pw" autocomplete="new-password" placeholder="New password">
    <input type="password" name="pw2" [(ngModel)]="pw2" autocomplete="new-password" placeholder="Repeat">
    <button [disabled]="state.busy || !!problem">Set password</button>
    <button type="button" (click)="target = null">Cancel</button>
    <small>{{ problem }}</small>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class UsersComponent implements OnInit {
  rows: UserRow[] = [];
  target: UserRow | null = null;
  pw = '';
  pw2 = '';
  state = new BusyTracker();
  constructor(private api: ApiService, private session: SessionService) {}

  get problem(): string | null { return passwordProblem(this.pw, this.pw2); }
  isSelf(u: UserRow): boolean { return !!this.session.user && this.session.user.id === u.id; }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.run(() => this.api.users(), r => { this.rows = r; }); }
  select(u: UserRow): void { this.target = u; this.pw = ''; this.pw2 = ''; }

  toggle(u: UserRow): void {
    this.state.run(() => this.api.setUserActive(u.id, !u.active), () => this.refresh(u.username + (u.active ? ' disabled' : ' enabled')));
  }

  reset(): void {
    const t = this.target;
    if (!t || this.problem) { return; }
    this.state.run(() => this.api.resetPassword(t.id, this.pw), () => { this.target = null; this.pw = ''; this.pw2 = ''; }, () => 'Password reset for ' + t.username);
  }

  private refresh(message: string): void {
    this.api.users().subscribe(r => { this.rows = r; this.state.ok(message); }, e => this.state.fail(e.message));
  }
}
