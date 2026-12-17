"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionService = void 0;
const core_1 = require("@angular/core");
const rxjs_1 = require("rxjs");
// In-memory session only (never persisted). Menu visibility only; the server enforces permissions.
let SessionService = class SessionService {
    constructor() {
        this.userSubject = new rxjs_1.BehaviorSubject(null);
        this.tokenValue = null;
        this.user$ = this.userSubject.asObservable();
    }
    get token() { return this.tokenValue; }
    get user() { return this.userSubject.value; }
    get isLoggedIn() { return this.tokenValue !== null; }
    start(token, user) {
        this.tokenValue = token;
        this.userSubject.next(user);
    }
    clear() {
        this.tokenValue = null;
        this.userSubject.next(null);
    }
    can(...roles) {
        const u = this.userSubject.value;
        return u !== null && roles.includes(u.role);
    }
};
SessionService = __decorate([
    core_1.Injectable({ providedIn: 'root' })
], SessionService);
exports.SessionService = SessionService;
