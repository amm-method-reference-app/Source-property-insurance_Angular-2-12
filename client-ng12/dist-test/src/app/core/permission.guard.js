"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PermissionGuard = void 0;
const core_1 = require("@angular/core");
const router_1 = require("@angular/router");
const session_service_1 = require("./session.service");
const permissions_1 = require("./permissions");
// Route guard keyed on a permission (route data 'needs') instead of role names, so the
// route table and the menu read from the same role table. UI only; the server enforces.
let PermissionGuard = class PermissionGuard {
    constructor(session, router) {
        this.session = session;
        this.router = router;
    }
    canActivate(route) {
        const user = this.session.user;
        if (!this.session.isLoggedIn || !user) {
            return this.router.createUrlTree(['/login']);
        }
        const needs = route.data['needs'];
        return !needs || permissions_1.hasPermission(user.role, needs) ? true : this.router.createUrlTree(['/dashboard']);
    }
};
PermissionGuard = __decorate([
    core_1.Injectable({ providedIn: 'root' }),
    __metadata("design:paramtypes", [session_service_1.SessionService, router_1.Router])
], PermissionGuard);
exports.PermissionGuard = PermissionGuard;
