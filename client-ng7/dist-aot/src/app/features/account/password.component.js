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
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ViewState } from '../../core/view-state';
import { checkPassword } from '../../core/password-rules';
var PasswordComponent = /** @class */ (function () {
    function PasswordComponent(fb, api, session) {
        this.api = api;
        this.session = session;
        this.state = new ViewState();
        this.form = fb.group({ oldPassword: ['', Validators.required], newPassword: ['', Validators.required], repeat: ['', Validators.required] });
    }
    PasswordComponent.prototype.hints = function () {
        var v = this.form.value;
        var out = v.newPassword ? checkPassword(v.newPassword, this.session.user ? this.session.user.username : '') : [];
        if (v.repeat && v.repeat !== v.newPassword) {
            out.push('Repeated password does not match');
        }
        return out;
    };
    PasswordComponent.prototype.submit = function () {
        var _this = this;
        var v = this.form.value;
        if (this.hints().length) {
            this.state.fail(this.hints().join('; '));
            return;
        }
        this.state.submit(this.api.changePassword(v.oldPassword, v.newPassword), 'Password changed', function () { return _this.form.reset({ oldPassword: '', newPassword: '', repeat: '' }); });
    };
    PasswordComponent = __decorate([
        Component({
            selector: 'app-password',
            template: "\n  <h2>Change password</h2>\n  <app-state [state]=\"state\"></app-state>\n  <form [formGroup]=\"form\" (ngSubmit)=\"submit()\">\n    <label>Current password <input type=\"password\" formControlName=\"oldPassword\" autocomplete=\"current-password\"></label>\n    <label>New password <input type=\"password\" formControlName=\"newPassword\" autocomplete=\"new-password\"></label>\n    <label>Repeat new password <input type=\"password\" formControlName=\"repeat\" autocomplete=\"new-password\"></label>\n    <ul><li *ngFor=\"let h of hints()\">{{ h }}</li></ul>\n    <button type=\"submit\" [disabled]=\"form.invalid || state.busy\">Change password</button>\n  </form>"
        }),
        __metadata("design:paramtypes", [FormBuilder, ApiService, SessionService])
    ], PasswordComponent);
    return PasswordComponent;
}());
export { PasswordComponent };
