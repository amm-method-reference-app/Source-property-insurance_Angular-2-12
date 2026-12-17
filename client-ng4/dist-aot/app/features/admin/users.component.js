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
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BusyTracker } from '../../shared/busy';
import { passwordProblem } from '../../core/helpers';
var UsersComponent = (function () {
    function UsersComponent(api, session) {
        this.api = api;
        this.session = session;
        this.rows = [];
        this.target = null;
        this.pw = '';
        this.pw2 = '';
        this.state = new BusyTracker();
    }
    Object.defineProperty(UsersComponent.prototype, "problem", {
        get: function () { return passwordProblem(this.pw, this.pw2); },
        enumerable: true,
        configurable: true
    });
    UsersComponent.prototype.isSelf = function (u) { return !!this.session.user && this.session.user.id === u.id; };
    UsersComponent.prototype.ngOnInit = function () { this.load(); };
    UsersComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.users(); }, function (r) { _this.rows = r; });
    };
    UsersComponent.prototype.select = function (u) { this.target = u; this.pw = ''; this.pw2 = ''; };
    UsersComponent.prototype.toggle = function (u) {
        var _this = this;
        this.state.run(function () { return _this.api.setUserActive(u.id, !u.active); }, function () { return _this.refresh(u.username + (u.active ? ' disabled' : ' enabled')); });
    };
    UsersComponent.prototype.reset = function () {
        var _this = this;
        var t = this.target;
        if (!t || this.problem) {
            return;
        }
        this.state.run(function () { return _this.api.resetPassword(t.id, _this.pw); }, function () { _this.target = null; _this.pw = ''; _this.pw2 = ''; }, function () { return 'Password reset for ' + t.username; });
    };
    UsersComponent.prototype.refresh = function (message) {
        var _this = this;
        this.api.users().subscribe(function (r) { _this.rows = r; _this.state.ok(message); }, function (e) { return _this.state.fail(e.message); });
    };
    UsersComponent = __decorate([
        Component({
            selector: 'app-users',
            template: "\n  <h2>Users</h2>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <table><tr><th>User</th><th>Name</th><th>Role</th><th>State</th><th>Actions</th></tr>\n    <tr *ngFor=\"let u of rows\"><td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td>\n      <td>{{ u.active ? 'active' : 'disabled' }}<span *ngIf=\"u.lockedUntil\"> (locked)</span></td>\n      <td><button type=\"button\" (click)=\"toggle(u)\" [disabled]=\"state.busy || isSelf(u)\">{{ u.active ? 'Disable' : 'Enable' }}</button>\n        <button type=\"button\" (click)=\"select(u)\" [disabled]=\"state.busy\">Reset password</button></td></tr></table>\n  <form *ngIf=\"target\" (ngSubmit)=\"reset()\">\n    <h3>Reset password for {{ target.username }}</h3>\n    <input type=\"password\" name=\"pw\" [(ngModel)]=\"pw\" autocomplete=\"new-password\" placeholder=\"New password\">\n    <input type=\"password\" name=\"pw2\" [(ngModel)]=\"pw2\" autocomplete=\"new-password\" placeholder=\"Repeat\">\n    <button [disabled]=\"state.busy || !!problem\">Set password</button>\n    <button type=\"button\" (click)=\"target = null\">Cancel</button>\n    <small>{{ problem }}</small>\n  </form>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], UsersComponent);
    return UsersComponent;
}());
export { UsersComponent };
