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
import { ViewState } from '../../core/view-state';
import { ACTION_DONE, ACTION_LABEL, allowedActions } from '../../core/policy-rules';
import { formatCents, parseMoneyToCents } from '../../core/money';
import { balanceCents } from '../../core/invoice-math';
var PolicyDetailComponent = /** @class */ (function () {
    function PolicyDetailComponent(route, api, session) {
        this.route = route;
        this.api = api;
        this.session = session;
        this.state = new ViewState();
        this.p = null;
        this.pending = null;
        this.limit = '';
    }
    PolicyDetailComponent.prototype.ngOnInit = function () { this.load(); };
    PolicyDetailComponent.prototype.money = function (c) { return formatCents(c); };
    PolicyDetailComponent.prototype.label = function (a) { return ACTION_LABEL[a]; };
    PolicyDetailComponent.prototype.balance = function (i) { return balanceCents(i); };
    PolicyDetailComponent.prototype.actions = function () { return this.p ? allowedActions(this.p.status, this.session.user ? this.session.user.role : null) : []; };
    PolicyDetailComponent.prototype.id = function () { return Number(this.route.snapshot.paramMap.get('id')); };
    PolicyDetailComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.policy(this.id()), function (d) { return _this.p = d; });
    };
    PolicyDetailComponent.prototype.start = function (a) {
        if (a === 'endorse' || a === 'cancel') {
            this.pending = a;
            this.limit = '';
        }
        else {
            this.run(a);
        }
    };
    PolicyDetailComponent.prototype.confirmEndorse = function () {
        var cents = parseMoneyToCents(this.limit);
        if (cents === null || cents <= 0) {
            this.state.fail('Enter a positive coverage limit with at most 2 decimals');
            return;
        }
        this.run('endorse');
    };
    PolicyDetailComponent.prototype.run = function (a) {
        var _this = this;
        var id = this.id();
        var calls = {
            endorse: function () { return _this.api.endorse(id, _this.limit); },
            renew: function () { return _this.api.renew(id); },
            reinstate: function () { return _this.api.reinstate(id); },
            cancel: function () { return _this.api.cancelPolicy(id); },
            invoice: function () { return _this.api.createInvoice(id); },
            approve: function () { return _this.api.decideReferral(id, 'approve'); },
            decline: function () { return _this.api.decideReferral(id, 'decline'); }
        };
        this.state.submit(calls[a](), ACTION_DONE[a], function () { _this.pending = null; _this.load(); });
    };
    PolicyDetailComponent = __decorate([
        Component({
            selector: 'app-policy-detail',
            template: "\n  <p><a routerLink=\"/policies\">Back to policies</a></p>\n  <app-state [state]=\"state\"></app-state>\n  <section *ngIf=\"p\">\n    <h2>Policy {{ p.policyNo }} <small>({{ p.status }})</small></h2>\n    <p>Customer <a [routerLink]=\"['/customers', p.customerId]\">{{ p.customerName }}</a>; property {{ p.address }} (built {{ p.yearBuilt }})</p>\n    <p>Coverage {{ money(p.coverageLimitCents) }}; premium {{ money(p.premiumCents) }}; term {{ p.effectiveDate }} to {{ p.expiryDate }}</p>\n    <div class=\"actions\">\n      <button type=\"button\" *ngFor=\"let a of actions()\" (click)=\"start(a)\" [disabled]=\"state.busy\">{{ label(a) }}</button>\n    </div>\n    <form *ngIf=\"pending === 'endorse'\" (ngSubmit)=\"confirmEndorse()\">\n      <label>New coverage limit <input name=\"limit\" [(ngModel)]=\"limit\" placeholder=\"300000.00\"></label>\n      <button type=\"submit\" [disabled]=\"state.busy\">Apply endorsement</button>\n      <button type=\"button\" (click)=\"pending = null\">Cancel</button>\n    </form>\n    <p *ngIf=\"pending === 'cancel'\">Cancel this policy?\n      <button type=\"button\" (click)=\"run('cancel')\" [disabled]=\"state.busy\">Yes, cancel</button>\n      <button type=\"button\" (click)=\"pending = null\">No</button></p>\n    <h3>Claims</h3>\n    <p *ngIf=\"!p.claims.length\">None.</p>\n    <ul><li *ngFor=\"let c of p.claims\">{{ c.claimNo }} - {{ c.status }}, reserve {{ money(c.reserveCents) }}, paid {{ money(c.paidCents) }}</li></ul>\n    <h3>Invoices</h3>\n    <p *ngIf=\"!p.invoices.length\">None.</p>\n    <ul><li *ngFor=\"let i of p.invoices\">{{ money(i.amountCents) }} due {{ i.dueDate }} - {{ i.status }}, balance {{ money(balance(i)) }}</li></ul>\n    <p><a routerLink=\"/documents\">Documents</a> can be attached with record ID {{ p.id }} (policy).</p>\n  </section>"
        }),
        __metadata("design:paramtypes", [ActivatedRoute, ApiService, SessionService])
    ], PolicyDetailComponent);
    return PolicyDetailComponent;
}());
export { PolicyDetailComponent };
