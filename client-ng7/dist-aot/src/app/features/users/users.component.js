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
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { checkPassword } from '../../core/password-rules';
import { formatTimestamp } from '../../core/dates';
var UsersComponent = /** @class */ (function () {
    function UsersComponent(api, session) {
        this.api = api;
        this.session = session;
        this.state = new ViewState();
        this.table = new TableView(['username', 'fullName', 'role'], 10);
        this.picked = null;
        this.newPassword = '';
    }
    UsersComponent.prototype.ngOnInit = function () { this.load(); };
    UsersComponent.prototype.stamp = function (v) { return formatTimestamp(v); };
    UsersComponent.prototype.isSelf = function (u) { return !!this.session.user && this.session.user.username === u.username; };
    UsersComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.users(), function (rows) { return _this.table.setRows(rows); });
    };
    UsersComponent.prototype.toggle = function (u) {
        var _this = this;
        this.state.submit(this.api.setUserActive(u.id, !u.active), u.username + (u.active ? ' disabled' : ' enabled'), function () { return _this.load(); });
    };
    UsersComponent.prototype.reset = function () {
        var _this = this;
        if (!this.picked) {
            return;
        }
        var problems = checkPassword(this.newPassword, this.picked.username);
        if (problems.length) {
            this.state.fail(problems.join('; '));
            return;
        }
        var name = this.picked.username;
        this.state.submit(this.api.resetPassword(this.picked.id, this.newPassword), 'Password reset for ' + name, function () { _this.picked = null; _this.newPassword = ''; });
    };
    UsersComponent = __decorate([
        Component({
            selector: 'app-users',
            template: "\n  <h2>User administration</h2>\n  <app-state [state]=\"state\"></app-state>\n  <label>Search <input [(ngModel)]=\"table.text\"></label>\n  <table *ngIf=\"table.view().total\">\n    <tr><th (click)=\"table.sortBy('username')\">User{{ table.indicator('username') }}</th><th>Name</th>\n      <th (click)=\"table.sortBy('role')\">Role{{ table.indicator('role') }}</th><th>Status</th><th>Actions</th></tr>\n    <tr *ngFor=\"let u of table.view().items\">\n      <td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td>\n      <td>{{ u.active ? 'active' : 'disabled' }}<span *ngIf=\"u.lockedUntil\"> (locked until {{ stamp(u.lockedUntil) }})</span></td>\n      <td><button type=\"button\" (click)=\"toggle(u)\" [disabled]=\"state.busy || isSelf(u)\">{{ u.active ? 'Disable' : 'Enable' }}</button>\n        <button type=\"button\" (click)=\"picked = u; newPassword = ''\">Reset password</button></td></tr>\n  </table>\n  <app-pager [table]=\"table\"></app-pager>\n  <form *ngIf=\"picked\" (ngSubmit)=\"reset()\">\n    <h3>Reset password for {{ picked.username }}</h3>\n    <label>New password <input type=\"password\" name=\"pw\" [(ngModel)]=\"newPassword\" autocomplete=\"new-password\"></label>\n    <button type=\"submit\" [disabled]=\"state.busy\">Set password</button>\n    <button type=\"button\" (click)=\"picked = null\">Cancel</button>\n  </form>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], UsersComponent);
    return UsersComponent;
}());
export { UsersComponent };
