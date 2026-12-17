import { Injectable } from '@angular/core';
import { CanActivate, Router, ActivatedRouteSnapshot } from '@angular/router';
import { SessionService } from './session.service';

// Route guard. Route data may list the roles that should see a page (UI convenience only).
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.session.isLoggedIn) {
      this.router.navigate(['/login']);
      return false;
    }
    const roles = route.data && route.data['roles'];
    if (roles && !this.session.can(...roles)) {
      this.router.navigate(['/home']);
      return false;
    }
    return true;
  }
}
