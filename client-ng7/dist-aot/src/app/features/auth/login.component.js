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
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
var LoginComponent = /** @class */ (function () {
    function LoginComponent(api, session, router) {
        this.api = api;
        this.session = session;
        this.router = router;
        this.username = '';
        this.password = '';
        this.busy = false;
        this.error = '';
    }
    LoginComponent.prototype.submit = function () {
        var _this = this;
        if (this.busy) {
            return;
        } // duplicate-submission guard
        this.busy = true;
        this.error = '';
        this.api.login(this.username, this.password).subscribe(function (r) { _this.session.start(r.token, r.user); _this.password = ''; _this.router.navigate(['/home']); }, function (e) { _this.error = e.message; _this.busy = false; _this.password = ''; }, function () { _this.busy = false; });
    };
    LoginComponent = __decorate([
        Component({
            selector: 'app-login',
            template: "\n  <h2>Sign in</h2>\n  <form (ngSubmit)=\"submit()\" #f=\"ngForm\" autocomplete=\"off\">\n    <label>Username <input name=\"username\" [(ngModel)]=\"username\" required autofocus></label>\n    <label>Password <input name=\"password\" type=\"password\" [(ngModel)]=\"password\" required></label>\n    <button type=\"submit\" [disabled]=\"busy || !f.valid\">{{ busy ? 'Signing in...' : 'Sign in' }}</button>\n  </form>\n  <app-notice [message]=\"error\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService, Router])
    ], LoginComponent);
    return LoginComponent;
}());
export { LoginComponent };
