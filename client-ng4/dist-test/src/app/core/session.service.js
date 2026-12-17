"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
var core_1 = require("@angular/core");
var Subject_1 = require("rxjs/Subject");
// Holds the signed-in user and token in memory only (never persisted).
var SessionService = (function () {
    function SessionService() {
        this._token = null;
        this._user = null;
        this.changes = new Subject_1.Subject();
        this.changes$ = this.changes.asObservable();
    }
    Object.defineProperty(SessionService.prototype, "token", {
        get: function () { return this._token; },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(SessionService.prototype, "user", {
        get: function () { return this._user; },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(SessionService.prototype, "isLoggedIn", {
        get: function () { return !!this._token; },
        enumerable: true,
        configurable: true
    });
    SessionService.prototype.start = function (token, user) {
        this._token = token;
        this._user = user;
        this.changes.next(user);
    };
    SessionService.prototype.clear = function () {
        this._token = null;
        this._user = null;
        this.changes.next(null);
    };
    // Menu visibility only. The server enforces the real permission check.
    SessionService.prototype.can = function () {
        var roles = [];
        for (var _i = 0; _i < arguments.length; _i++) {
            roles[_i] = arguments[_i];
        }
        return !!this._user && roles.indexOf(this._user.role) >= 0;
    };
    SessionService = __decorate([
        core_1.Injectable()
    ], SessionService);
    return SessionService;
}());
exports.SessionService = SessionService;
