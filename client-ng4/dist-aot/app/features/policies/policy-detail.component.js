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
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BusyTracker } from '../../shared/busy';
import { parseMoneyToCents } from '../../core/money';
import { daysUntil, renewalOpen } from '../../core/helpers';
import { ConfirmService } from '../../shared/confirm.service';
var PolicyDetailComponent = (function () {
    function PolicyDetailComponent(api, session, route, confirm) {
        this.api = api;
        this.session = session;
        this.route = route;
        this.confirm = confirm;
        this.p = null;
        this.newLimit = '';
        this.state = new BusyTracker();
        this.id = 0;
    }
    Object.defineProperty(PolicyDetailComponent.prototype, "canWrite", {
        get: function () { return this.session.can('admin', 'underwriter', 'agent'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(PolicyDetailComponent.prototype, "canRefer", {
        get: function () { return this.session.can('underwriter'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(PolicyDetailComponent.prototype, "canBill", {
        get: function () { return this.session.can('admin', 'agent'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(PolicyDetailComponent.prototype, "limitValid", {
        get: function () { var c = parseMoneyToCents(this.newLimit); return c !== null && c > 0; },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(PolicyDetailComponent.prototype, "canRenew", {
        get: function () { return !!this.p && renewalOpen(this.p.expiryDate); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(PolicyDetailComponent.prototype, "expiryDays", {
        get: function () { return this.p ? daysUntil(this.p.expiryDate) : 0; },
        enumerable: true,
        configurable: true
    });
    PolicyDetailComponent.prototype.ngOnInit = function () {
        var _this = this;
        this.route.params.subscribe(function (params) { _this.id = Number(params['id']); _this.load(); });
    };
    PolicyDetailComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.policy(_this.id); }, function (p) { _this.p = p; });
    };
    PolicyDetailComponent.prototype.endorse = function () {
        var _this = this;
        this.state.run(function () { return _this.api.endorse(_this.id, _this.newLimit); }, function () { _this.newLimit = ''; _this.load(); }, function () { return 'Endorsement saved'; });
    };
    PolicyDetailComponent.prototype.renew = function () {
        var _this = this;
        this.state.run(function () { return _this.api.renew(_this.id); }, function (r) { return _this.reloadWith('Renewed as ' + r.policyNo); });
    };
    PolicyDetailComponent.prototype.cancel = function () {
        var _this = this;
        this.confirm.ask('Cancel ' + (this.p ? this.p.policyNo : 'this policy') + '?', function () { return _this.state.run(function () { return _this.api.cancelPolicy(_this.id); }, function () { return _this.reloadWith('Policy cancelled'); }); }, 'Cancel policy');
    };
    PolicyDetailComponent.prototype.reinstate = function () {
        var _this = this;
        this.state.run(function () { return _this.api.reinstate(_this.id); }, function () { return _this.reloadWith('Policy reinstated'); });
    };
    PolicyDetailComponent.prototype.decide = function (d) {
        var _this = this;
        this.state.run(function () { return _this.api.decideReferral(_this.id, d); }, function () { return _this.reloadWith('Referral ' + d + 'd'); });
    };
    PolicyDetailComponent.prototype.invoice = function () {
        var _this = this;
        this.state.run(function () { return _this.api.createInvoice(_this.id); }, function () { return _this.reloadWith('Invoice created'); });
    };
    PolicyDetailComponent.prototype.reloadWith = function (message) {
        var _this = this;
        this.api.policy(this.id).subscribe(function (p) { _this.p = p; _this.state.ok(message); }, function (e) { return _this.state.fail(e.message); });
    };
    PolicyDetailComponent = __decorate([
        Component({
            selector: 'app-policy-detail',
            template: "\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <div *ngIf=\"p\">\n    <h2>{{ p.policyNo }} <span [class]=\"p.status | statusClass\">{{ p.status }}</span></h2>\n    <p>Customer <a [routerLink]=\"['/customers', p.customerId]\">{{ p.customerName }}</a>, {{ p.address }} (built {{ p.yearBuilt }})</p>\n    <p>Term {{ p.effectiveDate }} to {{ p.expiryDate }} ({{ expiryDays }} days left). Coverage {{ p.coverageLimitCents | money }}, premium {{ p.premiumCents | money }}.</p>\n    <fieldset *ngIf=\"p.status === 'bound' && canWrite\">\n      <legend>Endorse coverage</legend>\n      <input [(ngModel)]=\"newLimit\" name=\"newLimit\" placeholder=\"New limit, e.g. 300000.00\">\n      <button type=\"button\" (click)=\"endorse()\" [disabled]=\"state.busy || !limitValid\">Endorse</button>\n    </fieldset>\n    <p class=\"actions\">\n      <button type=\"button\" *ngIf=\"p.status === 'bound' && canWrite\" (click)=\"renew()\" [disabled]=\"state.busy || !canRenew\"\n        [title]=\"canRenew ? '' : 'Renewal opens 60 days before expiry'\">Renew</button>\n      <button type=\"button\" *ngIf=\"p.status === 'bound' && canWrite\" (click)=\"cancel()\" [disabled]=\"state.busy\">Cancel policy</button>\n      <button type=\"button\" *ngIf=\"p.status === 'cancelled' && canRefer\" (click)=\"reinstate()\" [disabled]=\"state.busy\">Reinstate</button>\n      <button type=\"button\" *ngIf=\"p.status === 'referred' && canRefer\" (click)=\"decide('approve')\" [disabled]=\"state.busy\">Approve referral</button>\n      <button type=\"button\" *ngIf=\"p.status === 'referred' && canRefer\" (click)=\"decide('decline')\" [disabled]=\"state.busy\">Decline referral</button>\n      <button type=\"button\" *ngIf=\"p.status === 'bound' && canBill && !p.invoices.length\" (click)=\"invoice()\" [disabled]=\"state.busy\">Create invoice</button>\n    </p>\n    <h3>Claims</h3>\n    <p *ngIf=\"!p.claims.length\">No claims on this policy.</p>\n    <table *ngIf=\"p.claims.length\"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th></tr>\n      <tr *ngFor=\"let c of p.claims\"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ c.reserveCents | money }}</td><td>{{ c.paidCents | money }}</td></tr></table>\n    <h3>Invoices</h3>\n    <p *ngIf=\"!p.invoices.length\">Not invoiced.</p>\n    <table *ngIf=\"p.invoices.length\"><tr><th>ID</th><th>Due</th><th>Amount</th><th>Paid</th><th>Status</th></tr>\n      <tr *ngFor=\"let i of p.invoices\"><td>{{ i.id }}</td><td>{{ i.dueDate }}</td><td>{{ i.amountCents | money }}</td><td>{{ i.paidCents | money }}</td><td>{{ i.status }}</td></tr></table>\n    <app-document-list entity=\"policy\" [entityId]=\"p.id\"></app-document-list>\n  </div>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>\n  <p><a routerLink=\"/policies\">Back to policies</a></p>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService, ActivatedRoute, ConfirmService])
    ], PolicyDetailComponent);
    return PolicyDetailComponent;
}());
export { PolicyDetailComponent };
