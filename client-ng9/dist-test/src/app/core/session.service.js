"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const core_1 = require("@angular/core");
const rxjs_1 = require("rxjs");
// Holds the signed-in user and token in memory only (never persisted).
let SessionService = class SessionService {
    constructor() {
        this._token = null;
        this._user = null;
        this.changes = new rxjs_1.Subject();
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
};
SessionService = tslib_1.__decorate([
    core_1.Injectable({ providedIn: 'root' })
], SessionService);
exports.SessionService = SessionService;
