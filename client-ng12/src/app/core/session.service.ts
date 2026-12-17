import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, Role } from './models';

// In-memory session only (never persisted). Menu visibility only; the server enforces permissions.
@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly userSubject = new BehaviorSubject<User | null>(null);
  private tokenValue: string | null = null;

  readonly user$: Observable<User | null> = this.userSubject.asObservable();

  get token(): string | null { return this.tokenValue; }
  get user(): User | null { return this.userSubject.value; }
  get isLoggedIn(): boolean { return this.tokenValue !== null; }

  start(token: string, user: User): void {
    this.tokenValue = token;
    this.userSubject.next(user);
  }

  clear(): void {
    this.tokenValue = null;
    this.userSubject.next(null);
  }

  can(...roles: Role[]): boolean {
    const u = this.userSubject.value;
    return u !== null && roles.includes(u.role);
  }
}
