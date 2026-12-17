import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';
import * as i0 from "@angular/core";
// Holds the signed-in user and token in memory only (never persisted).
export class SessionService {
    constructor() {
        this._token = null;
        this._user = null;
        this.changes = new Subject();
        this.changes$ = this.changes.asObservable();
    }
    get token() { return this._token; }
    get user() { return this._user; }
    get isLoggedIn() { return !!this._token; }
    start(token, user) {
        this._token = token;
        this._user = user;
        this.changes.next(user);
    }
    clear() {
        this._token = null;
        this._user = null;
        this.changes.next(null);
    }
    // Menu visibility only. The server enforces the real permission check.
    can(...roles) {
        return !!this._user && roles.indexOf(this._user.role) >= 0;
    }
}
SessionService.ɵfac = function SessionService_Factory(t) { return new (t || SessionService)(); };
SessionService.ɵprov = i0.ɵɵdefineInjectable({ token: SessionService, factory: SessionService.ɵfac, providedIn: 'root' });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(SessionService, [{
        type: Injectable,
        args: [{ providedIn: 'root' }]
    }], null, null); })();
