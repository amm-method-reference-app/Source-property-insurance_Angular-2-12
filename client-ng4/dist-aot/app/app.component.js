var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './core/session.service';
import { ApiService } from './core/api.service';
import { MENU, visibleMenu } from './core/helpers';
import { IdleService } from './core/idle.service';
var AppComponent = (function () {
    function AppComponent(session, api, router, idle) {
        var _this = this;
        this.session = session;
        this.api = api;
        this.router = router;
        this.idle = idle;
        this.session.changes$.subscribe(function (u) { return u ? _this.idle.start() : _this.idle.stop(); });
    }
    Object.defineProperty(AppComponent.prototype, "menu", {
        get: function () { return visibleMenu(MENU, this.session.user ? this.session.user.role : null); },
        enumerable: true,
        configurable: true
    });
    AppComponent.prototype.logout = function () {
        var _this = this;
        var done = function () { _this.session.clear(); _this.router.navigate(['/login']); };
        this.api.logout().subscribe(done, done);
    };
    AppComponent = __decorate([
        Component({
            selector: 'app-root',
            template: "\n  <header><strong>Property Insurance Demo</strong> <small>(synthetic data, Angular 4)</small>\n    <nav *ngIf=\"session.isLoggedIn\">\n      <a *ngFor=\"let m of menu\" [routerLink]=\"m.path\" routerLinkActive=\"active\">{{ m.label }}</a>\n      <a routerLink=\"/password\" routerLinkActive=\"active\">Password</a>\n      <span>{{ session.user?.fullName }} ({{ session.user?.role }})</span>\n      <button (click)=\"logout()\">Sign out</button>\n    </nav></header>\n  <app-overlays></app-overlays>\n  <main><router-outlet></router-outlet></main>"
        }),
        __metadata("design:paramtypes", [SessionService, ApiService, Router, IdleService])
    ], AppComponent);
    return AppComponent;
}());
export { AppComponent };
