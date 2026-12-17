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
import { BusyTracker } from '../../shared/busy';
import { passwordProblem } from '../../core/helpers';
var ChangePasswordComponent = (function () {
    function ChangePasswordComponent(api) {
        this.api = api;
        this.oldPw = '';
        this.newPw = '';
        this.repeat = '';
        this.state = new BusyTracker();
    }
    Object.defineProperty(ChangePasswordComponent.prototype, "problem", {
        get: function () { return passwordProblem(this.newPw, this.repeat); },
        enumerable: true,
        configurable: true
    });
    ChangePasswordComponent.prototype.submit = function () {
        var _this = this;
        this.state.run(function () { return _this.api.changePassword(_this.oldPw, _this.newPw); }, function () { _this.oldPw = ''; _this.newPw = ''; _this.repeat = ''; }, function () { return 'Password changed'; });
    };
    ChangePasswordComponent = __decorate([
        Component({
            selector: 'app-change-password',
            template: "\n  <h2>Change password</h2>\n  <form (ngSubmit)=\"submit()\">\n    <label>Current <input type=\"password\" name=\"old\" [(ngModel)]=\"oldPw\" autocomplete=\"current-password\"></label>\n    <label>New <input type=\"password\" name=\"new\" [(ngModel)]=\"newPw\" autocomplete=\"new-password\"></label>\n    <label>Repeat <input type=\"password\" name=\"rep\" [(ngModel)]=\"repeat\" autocomplete=\"new-password\"></label>\n    <button [disabled]=\"state.busy || !oldPw || !!problem\">Change password</button>\n    <small>{{ problem }}</small>\n  </form>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], ChangePasswordComponent);
    return ChangePasswordComponent;
}());
export { ChangePasswordComponent };
