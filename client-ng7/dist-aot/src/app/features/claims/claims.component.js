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
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';
var ClaimsComponent = /** @class */ (function () {
    function ClaimsComponent(fb, api) {
        this.api = api;
        this.rows = [];
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
        this.form = fb.group({
            policyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
            lossDate: ['', dateValidator],
            description: ['', Validators.required],
            reserve: ['', [Validators.required, moneyValidator]]
        });
    }
    ClaimsComponent.prototype.money = function (c) { return formatCents(c); };
    ClaimsComponent.prototype.ngOnInit = function () { this.load(); };
    ClaimsComponent.prototype.load = function () {
        var _this = this;
        this.api.claims().subscribe(function (r) { return _this.rows = r; }, function (e) { return _this.show(e.message, 'error'); });
    };
    ClaimsComponent.prototype.file = function () {
        var _this = this;
        if (this.busy) {
            return;
        }
        var v = this.form.value;
        this.busy = true;
        this.api.fileClaim(Number(v.policyId), v.lossDate, v.description, v.reserve).subscribe(function (r) { _this.busy = false; _this.show('Filed ' + r.claimNo, 'ok'); _this.form.reset(); _this.load(); }, function (e) { _this.busy = false; _this.show(e.message, 'error'); });
    };
    ClaimsComponent.prototype.pay = function (c, amount) {
        var _this = this;
        this.busy = true;
        this.api.payClaim(c.id, amount).subscribe(function () { _this.busy = false; _this.show('Payment recorded for ' + c.claimNo, 'ok'); _this.load(); }, function (e) { _this.busy = false; _this.show(e.message, 'error'); });
    };
    ClaimsComponent.prototype.show = function (m, k) { this.message = m; this.kind = k; };
    ClaimsComponent = __decorate([
        Component({
            selector: 'app-claims',
            template: "\n  <h2>Claims</h2>\n  <form [formGroup]=\"form\" (ngSubmit)=\"file()\">\n    <label>Policy ID <input formControlName=\"policyId\"></label>\n    <label>Loss date <input formControlName=\"lossDate\" placeholder=\"YYYY-MM-DD\"></label>\n    <label>Description <input formControlName=\"description\"></label>\n    <label>Reserve <input formControlName=\"reserve\"></label>\n    <button [disabled]=\"form.invalid || busy\">File claim</button>\n  </form>\n  <table *ngIf=\"rows.length\"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th>Pay</th></tr>\n    <tr *ngFor=\"let c of rows\"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ money(c.reserveCents) }}</td><td>{{ money(c.paidCents) }}</td>\n      <td><input #amt size=\"8\" placeholder=\"0.00\"><button (click)=\"pay(c, amt.value); amt.value=''\" [disabled]=\"busy\">Pay</button></td></tr></table>\n  <p *ngIf=\"!rows.length\">No claims.</p>\n  <app-notice [message]=\"message\" [kind]=\"kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [FormBuilder, ApiService])
    ], ClaimsComponent);
    return ClaimsComponent;
}());
export { ClaimsComponent };
