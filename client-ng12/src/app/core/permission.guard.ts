import { Injectable } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivate, Router, UrlTree } from '@angular/router';
import { SessionService } from './session.service';
import { Permission, hasPermission } from './permissions';

// Route guard keyed on a permission (route data 'needs') instead of role names, so the
// route table and the menu read from the same role table. UI only; the server enforces.
@Injectable({ providedIn: 'root' })
export class PermissionGuard implements CanActivate {
  constructor(private session: SessionService, private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean | UrlTree {
    const user = this.session.user;
    if (!this.session.isLoggedIn || !user) { return this.router.createUrlTree(['/login']); }
    const needs = route.data['needs'] as Permission | undefined;
    return !needs || hasPermission(user.role, needs) ? true : this.router.createUrlTree(['/dashboard']);
  }
}
