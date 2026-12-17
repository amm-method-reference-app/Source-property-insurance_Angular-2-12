import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './session.service';
import * as i0 from "@angular/core";
import * as i1 from "./session.service";
import * as i2 from "@angular/router";
// Guards both activation and lazy-module loading. Roles in route data are UI convenience only.
export class AuthGuard {
    constructor(session, router) {
        this.session = session;
        this.router = router;
    }
    canActivate(route) {
        return this.check(route.data && route.data['roles']);
    }
    canLoad(route) {
        return this.check(route.data && route.data['roles']);
    }
    check(roles) {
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
AuthGuard.ɵfac = function AuthGuard_Factory(t) { return new (t || AuthGuard)(i0.ɵɵinject(i1.SessionService), i0.ɵɵinject(i2.Router)); };
AuthGuard.ɵprov = i0.ɵɵdefineInjectable({ token: AuthGuard, factory: AuthGuard.ɵfac, providedIn: 'root' });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(AuthGuard, [{
        type: Injectable,
        args: [{ providedIn: 'root' }]
    }], function () { return [{ type: i1.SessionService }, { type: i2.Router }]; }, null); })();
