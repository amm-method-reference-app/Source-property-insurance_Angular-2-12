import { Injectable } from '@angular/core';
import { CanActivate, CanLoad, Router, ActivatedRouteSnapshot, Route } from '@angular/router';
import { SessionService } from './session.service';

// Guards both activation and lazy-module loading. Roles in route data are UI convenience only.
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate, CanLoad {
  constructor(private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    return this.check(route.data && route.data['roles']);
  }

  canLoad(route: Route): boolean {
    return this.check(route.data && route.data['roles']);
  }

  private check(roles?: any[]): boolean {
    if (!this.session.isLoggedIn) {
      this.router.navigate(['/login']);
      return false;
    }
    if (roles && !this.session.can(...roles)) {
      this.router.navigate(['/dashboard']);
      return false;
    }
    return true;
  }
}
