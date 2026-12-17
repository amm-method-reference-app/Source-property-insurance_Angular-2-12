import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './session.service';
import { ApiService } from './api.service';
import { idleState } from './helpers';

export const IDLE_LIMIT_MS = 30 * 60 * 1000;
export const IDLE_WARN_MS = 2 * 60 * 1000;

// Mirrors the server's 30 minute session: signs the user out after inactivity and warns two minutes before.
@Injectable()
export class IdleService {
  warning = false;
  private last = Date.now();
  private timer: any = null;

  constructor(private session: SessionService, private api: ApiService, private router: Router, private zone: NgZone) {}

  start(): void {
    if (this.timer || typeof window === 'undefined') { return; }
    this.last = Date.now();
    ['click', 'keydown', 'mousemove'].forEach(e => window.addEventListener(e, this.touch, true));
    this.zone.runOutsideAngular(() => { this.timer = setInterval(() => this.zone.run(() => this.check()), 15000); });
  }

  stop(): void {
    if (!this.timer) { return; }
    clearInterval(this.timer);
    this.timer = null;
    this.warning = false;
    ['click', 'keydown', 'mousemove'].forEach(e => window.removeEventListener(e, this.touch, true));
  }

  stayActive(): void { this.last = Date.now(); this.warning = false; }

  private touch = (): void => { if (!this.warning) { this.last = Date.now(); } };

  check(now: number = Date.now()): void {
    if (!this.session.isLoggedIn) { this.warning = false; return; }
    const s = idleState(this.last, now, IDLE_LIMIT_MS, IDLE_WARN_MS);
    this.warning = s === 'warn';
    if (s === 'expired') {
      const done = () => { this.session.clear(); this.warning = false; this.router.navigate(['/login']); };
      this.api.logout().subscribe(done, done);
    }
  }
}
