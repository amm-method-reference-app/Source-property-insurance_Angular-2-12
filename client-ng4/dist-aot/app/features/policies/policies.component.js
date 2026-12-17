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
import { ActivatedRoute } from '@angular/router';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';
var PoliciesComponent = (function () {
    function PoliciesComponent(fb, api, session, route) {
        var _this = this;
        this.api = api;
        this.session = session;
        this.route = route;
        this.rows = [];
        this.quote = null;
        this.filter = '';
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
        this.form = fb.group({
            propertyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
            coverageLimit: ['', [Validators.required, moneyValidator]],
            effectiveDate: ['', dateValidator]
        });
        // Any edit invalidates a previous quote so a stale premium is never bound.
        this.form.valueChanges.subscribe(function () { _this.quote = null; });
    }
    PoliciesComponent.prototype.money = function (c) { return formatCents(c); };
    PoliciesComponent.prototype.ngOnInit = function () {
        var q = this.route.snapshot.queryParams;
        if (q['status']) {
            this.filter = q['status'];
        }
        if (q['propertyId'] && /^\d+$/.test(q['propertyId'])) {
            this.form.patchValue({ propertyId: q['propertyId'] });
        }
        this.load();
    };
    PoliciesComponent.prototype.load = function () {
        var _this = this;
        this.api.policies(this.filter).subscribe(function (r) { return _this.rows = r; }, function (e) { return _this.show(e.message, 'error'); });
    };
    PoliciesComponent.prototype.doQuote = function () {
        var _this = this;
        var v = this.form.value;
        this.busy = true;
        this.api.quote(Number(v.propertyId), v.coverageLimit).subscribe(function (q) { _this.busy = false; var saved = _this.form.value; _this.form.setValue(saved, { emitEvent: false }); _this.quote = q; }, function (e) { _this.busy = false; _this.show(e.message, 'error'); });
    };
    PoliciesComponent.prototype.doBind = function () {
        var _this = this;
        var v = this.form.value;
        this.busy = true;
        this.api.bind(Number(v.propertyId), v.coverageLimit, v.effectiveDate).subscribe(function (r) { _this.busy = false; _this.show('Created ' + r.policyNo + ' (' + r.status + ')', 'ok'); _this.load(); }, function (e) { _this.busy = false; _this.show(e.message, 'error'); });
    };
    PoliciesComponent.prototype.decide = function (p, d) {
        var _this = this;
        this.api.decideReferral(p.id, d).subscribe(function () { _this.show(p.policyNo + ' ' + d + 'd', 'ok'); _this.load(); }, function (e) { return _this.show(e.message, 'error'); });
    };
    PoliciesComponent.prototype.cancel = function (p) {
        var _this = this;
        this.api.cancelPolicy(p.id).subscribe(function () { _this.show(p.policyNo + ' cancelled', 'ok'); _this.load(); }, function (e) { return _this.show(e.message, 'error'); });
    };
    PoliciesComponent.prototype.show = function (m, k) { this.message = m; this.kind = k; };
    PoliciesComponent = __decorate([
        Component({
            selector: 'app-policies',
            template: "\n  <h2>Policies</h2>\n  <form [formGroup]=\"form\" (ngSubmit)=\"doQuote()\">\n    <label>Property ID <input formControlName=\"propertyId\"></label>\n    <label>Coverage limit <input formControlName=\"coverageLimit\" placeholder=\"250000.00\"></label>\n    <label>Effective date <input formControlName=\"effectiveDate\" placeholder=\"YYYY-MM-DD\"></label>\n    <button type=\"submit\" [disabled]=\"form.get('propertyId').invalid || form.get('coverageLimit').invalid || busy\">Get quote</button>\n    <button type=\"button\" (click)=\"doBind()\" [disabled]=\"form.invalid || busy || !quote\">Bind</button>\n  </form>\n  <p *ngIf=\"quote\">Premium {{ money(quote.premiumCents) }} <span *ngIf=\"quote.referred\">(will be referred to underwriting)</span></p>\n  <label>Status filter <select [(ngModel)]=\"filter\" (change)=\"load()\">\n    <option value=\"\">All</option><option>bound</option><option>referred</option><option>cancelled</option></select></label>\n  <p *ngIf=\"!rows.length\">No policies.</p>\n  <table *ngIf=\"rows.length\"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th></th></tr>\n    <tr *ngFor=\"let p of rows\"><td><a [routerLink]=\"['/policies', p.id]\">{{ p.policyNo }}</a></td><td>{{ p.status }}</td><td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td>\n      <td><button *ngIf=\"p.status === 'referred' && session.can('admin','underwriter')\" (click)=\"decide(p, 'approve')\">Approve</button>\n          <button *ngIf=\"p.status === 'referred' && session.can('admin','underwriter')\" (click)=\"decide(p, 'decline')\">Decline</button>\n          <button *ngIf=\"p.status === 'bound'\" (click)=\"cancel(p)\">Cancel</button></td></tr></table>\n  <app-notice [message]=\"message\" [kind]=\"kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [FormBuilder, ApiService, SessionService, ActivatedRoute])
    ], PoliciesComponent);
    return PoliciesComponent;
}());
export { PoliciesComponent };
