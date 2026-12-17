import { Injectable } from '@angular/core';
import { Subject } from 'rxjs/Subject';
import { Observable } from 'rxjs/Observable';
import { User, Role } from './models';

// Holds the signed-in user and token in memory only (never persisted).
@Injectable()
export class SessionService {
  private _token: string | null = null;
  private _user: User | null = null;
  private changes = new Subject<User | null>();
  readonly changes$: Observable<User | null> = this.changes.asObservable();

  get token(): string | null { return this._token; }
  get user(): User | null { return this._user; }
  get isLoggedIn(): boolean { return !!this._token; }

  start(token: string, user: User): void {
    this._token = token;
    this._user = user;
    this.changes.next(user);
  }

  clear(): void {
    this._token = null;
    this._user = null;
    this.changes.next(null);
  }

  // Menu visibility only. The server enforces the real permission check.
  can(...roles: Role[]): boolean {
    return !!this._user && roles.indexOf(this._user.role) >= 0;
  }
}
