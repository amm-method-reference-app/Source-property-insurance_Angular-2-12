import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { SessionService } from './session.service';
import { Role } from './models';

// Route guard with optional role data. UI convenience only; the server enforces permissions.
@Injectable({ providedIn: 'root' })
export class AuthGuard implements CanActivate {
  constructor(private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    if (!this.session.isLoggedIn) { return this.router.createUrlTree(['/login']); }
    const roles = route.data['roles'] as Role[] | undefined;
    if (roles && !this.session.can(...roles)) { return this.router.createUrlTree(['/dashboard']); }
    return true;
  }
}
