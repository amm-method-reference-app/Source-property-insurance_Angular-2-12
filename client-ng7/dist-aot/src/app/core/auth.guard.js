var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './session.service';
// Route guard. Route data may list the roles that should see a page (UI convenience only).
var AuthGuard = /** @class */ (function () {
    function AuthGuard(session, router) {
        this.session = session;
        this.router = router;
    }
    AuthGuard.prototype.canActivate = function (route) {
        var _a;
        if (!this.session.isLoggedIn) {
            this.router.navigate(['/login']);
            return false;
        }
        var roles = route.data && route.data['roles'];
        if (roles && !(_a = this.session).can.apply(_a, roles)) {
            this.router.navigate(['/home']);
            return false;
        }
        return true;
    };
    AuthGuard = __decorate([
        Injectable(),
        __metadata("design:paramtypes", [SessionService, Router])
    ], AuthGuard);
    return AuthGuard;
}());
export { AuthGuard };
