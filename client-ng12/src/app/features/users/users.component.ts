import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { UserRow } from '../../core/models';

@Component({
  selector: 'app-users',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>User administration</h2>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <table *ngIf="rows.length > 0">
    <tr><th>User</th><th>Name</th><th>Role</th><th>Active</th><th>Locked until</th><th></th></tr>
    <tr *ngFor="let u of rows">
      <td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td><td>{{ u.active ? 'yes' : 'no' }}</td><td>{{ u.lockedUntil || '-' }}</td>
      <td>
        <button type="button" [disabled]="busy || u.id === selfId" (click)="toggle(u)">{{ u.active ? 'Disable' : 'Enable' }}</button>
        <button type="button" [disabled]="busy" (click)="pick(u)">Reset password</button>
      </td>
    </tr>
  </table>
  <form *ngIf="target" [formGroup]="resetForm" (ngSubmit)="reset()">
    <h3>Reset password for {{ target.username }}</h3>
    <label>New password <input type="password" formControlName="newPassword" autocomplete="new-password"></label>
    <button type="submit" [disabled]="busy || resetForm.invalid">Set password</button>
    <button type="button" (click)="target = null">Cancel</button>
  </form>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class UsersComponent extends BaseView implements OnInit {
  readonly resetForm = new FormGroup({ newPassword: new FormControl('', [Validators.required, Validators.minLength(8)]) });
  rows: UserRow[] = [];
  target: UserRow | null = null;
  readonly selfId: number;

  constructor(private api: ApiService, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.selfId = session.user ? session.user.id : -1;
  }

  ngOnInit(): void { this.load(); }

  load(): void { this.fetch(this.api.users(), r => { this.rows = r; }); }

  toggle(u: UserRow): void {
    this.act(this.api.setUserActive(u.id, !u.active), r => {
      this.show(u.username + (r.active ? ' enabled' : ' disabled'), 'ok');
      this.load();
    });
  }

  pick(u: UserRow): void { this.target = u; this.resetForm.reset({ newPassword: '' }); this.message = ''; }

  reset(): void {
    if (!this.target) { return; }
    const name = this.target.username;
    this.act(this.api.resetPassword(this.target.id, String(this.resetForm.get('newPassword')!.value)), () => {
      this.show('Password reset for ' + name, 'ok');
      this.target = null;
      this.resetForm.reset({ newPassword: '' });
    });
  }
}
