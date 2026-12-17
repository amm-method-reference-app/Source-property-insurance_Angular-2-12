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
import { invoiceBalance, isOverdue, paginate, todayIso, totalOutstanding } from '../../core/helpers';
import { parseMoneyToCents, formatCents } from '../../core/money';
var BillingComponent = (function () {
    function BillingComponent(api, session) {
        this.api = api;
        this.session = session;
        this.rows = [];
        this.filter = 'open';
        this.policyId = '';
        this.page = 0;
        this.pageSize = 20;
        this.state = new BusyTracker();
        this.today = todayIso();
    }
    Object.defineProperty(BillingComponent.prototype, "canBill", {
        get: function () { return this.session.can('admin', 'agent'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(BillingComponent.prototype, "outstanding", {
        get: function () { return totalOutstanding(this.rows); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(BillingComponent.prototype, "pageRows", {
        get: function () { return paginate(this.rows, this.page, this.pageSize); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(BillingComponent.prototype, "policyIdValid", {
        get: function () { return /^\d+$/.test(this.policyId); },
        enumerable: true,
        configurable: true
    });
    BillingComponent.prototype.balance = function (i) { return invoiceBalance(i); };
    BillingComponent.prototype.overdue = function (i) { return isOverdue(i, this.today); };
    BillingComponent.prototype.money = function (c) { return formatCents(c); };
    BillingComponent.prototype.ngOnInit = function () { this.load(); };
    BillingComponent.prototype.load = function () {
        var _this = this;
        this.page = 0;
        this.state.run(function () { return _this.api.invoices(_this.filter); }, function (r) { _this.rows = r; });
    };
    BillingComponent.prototype.create = function () {
        var _this = this;
        this.state.run(function () { return _this.api.createInvoice(Number(_this.policyId)); }, function (r) { _this.policyId = ''; _this.reload('Invoice ' + r.invoiceId + ' created'); });
    };
    BillingComponent.prototype.pay = function (i, amount) {
        var _this = this;
        var cents = parseMoneyToCents(amount.replace(/,/g, ''));
        if (cents === null || cents <= 0) {
            this.state.fail('Enter a positive amount with at most 2 decimals.');
            return;
        }
        if (cents > this.balance(i)) {
            this.state.fail('Amount is more than the balance.');
            return;
        }
        this.state.run(function () { return _this.api.payInvoice(i.id, amount.replace(/,/g, '')); }, function (r) { return _this.reload('Receipt recorded, balance ' + formatCents(r.balanceCents)); });
    };
    BillingComponent.prototype.reload = function (message) {
        var _this = this;
        this.api.invoices(this.filter).subscribe(function (r) { _this.rows = r; _this.state.ok(message); }, function (e) { return _this.state.fail(e.message); });
    };
    BillingComponent = __decorate([
        Component({
            selector: 'app-billing',
            template: "\n  <h2>Billing</h2>\n  <form *ngIf=\"canBill\" (ngSubmit)=\"create()\" class=\"inline\">\n    <label>Invoice policy ID <input name=\"policyId\" [(ngModel)]=\"policyId\" size=\"6\"></label>\n    <button [disabled]=\"state.busy || !policyIdValid\">Create invoice</button>\n  </form>\n  <label>Status <select [(ngModel)]=\"filter\" (change)=\"load()\" name=\"filter\">\n    <option value=\"\">All</option><option value=\"open\">Open</option><option value=\"paid\">Paid</option><option value=\"void\">Void</option></select></label>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p>{{ rows.length }} invoices, outstanding {{ outstanding | money }}</p>\n  <p *ngIf=\"!rows.length && !state.busy\">No invoices.</p>\n  <table *ngIf=\"rows.length\">\n    <tr><th>ID</th><th>Policy</th><th>Due</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Status</th><th *ngIf=\"canBill\">Receive</th></tr>\n    <tr *ngFor=\"let i of pageRows\" [class.overdue]=\"overdue(i)\">\n      <td>{{ i.id }}</td><td>{{ i.policyNo }}</td><td>{{ i.dueDate }}<span *ngIf=\"overdue(i)\"> (overdue)</span></td>\n      <td>{{ i.amountCents | money }}</td><td>{{ i.paidCents | money }}</td><td>{{ balance(i) | money }}</td>\n      <td [class]=\"i.status | statusClass\">{{ i.status }}</td>\n      <td *ngIf=\"canBill\"><span *ngIf=\"i.status === 'open'\">\n        <input #amt size=\"9\" [placeholder]=\"money(balance(i))\">\n        <button type=\"button\" (click)=\"pay(i, amt.value || money(balance(i)).replace(',', ''))\" [disabled]=\"state.busy\">Pay</button></span></td>\n    </tr>\n  </table>\n  <app-pager [page]=\"page\" [total]=\"rows.length\" [size]=\"pageSize\" (pageChange)=\"page = $event\"></app-pager>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], BillingComponent);
    return BillingComponent;
}());
export { BillingComponent };
