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
import { balanceCents, isOverdue, summarize, validatePayment } from '../../core/invoice-math';
import { formatCents } from '../../core/money';
import { todayIso } from '../../core/dates';
var InvoicesComponent = /** @class */ (function () {
    function InvoicesComponent(api, session) {
        this.api = api;
        this.state = new ViewState();
        this.table = new TableView(['policyNo', 'status', 'dueDate'], 10);
        this.summary = { openCount: 0, outstandingCents: 0, overdueCents: 0, paidCents: 0 };
        this.status = '';
        this.overdueOnly = false;
        this.amounts = {};
        this.today = todayIso();
        this.canPay = session.can('admin', 'agent');
    }
    InvoicesComponent.prototype.money = function (c) { return formatCents(c); };
    InvoicesComponent.prototype.balance = function (i) { return balanceCents(i); };
    InvoicesComponent.prototype.overdue = function (i) { return isOverdue(i, this.today); };
    InvoicesComponent.prototype.ngOnInit = function () { this.load(); };
    InvoicesComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.invoices(this.status), function (rows) {
            _this.table.setRows(rows);
            _this.summary = summarize(rows, _this.today);
            _this.applyFilter();
        });
    };
    InvoicesComponent.prototype.applyFilter = function () {
        var _this = this;
        this.table.setFilter(String(this.overdueOnly), this.overdueOnly ? (function (r) { return _this.overdue(r); }) : null);
    };
    InvoicesComponent.prototype.pay = function (i) {
        var _this = this;
        var check = validatePayment(i, this.amounts[i.id] || '');
        if (!check.ok) {
            this.state.fail(check.error);
            return;
        }
        this.state.submit(this.api.payInvoice(i.id, this.amounts[i.id]), function (r) { return 'Paid; balance now ' + formatCents(r.balanceCents); }, function () { delete _this.amounts[i.id]; _this.load(); });
    };
    InvoicesComponent = __decorate([
        Component({
            selector: 'app-invoices',
            template: "\n  <h2>Billing</h2>\n  <app-state [state]=\"state\"></app-state>\n  <p>Open invoices: {{ summary.openCount }}. Outstanding {{ money(summary.outstandingCents) }},\n    of which overdue {{ money(summary.overdueCents) }}. Collected {{ money(summary.paidCents) }}.</p>\n  <label>Status <select [(ngModel)]=\"status\" (change)=\"load()\">\n    <option value=\"\">All</option><option value=\"open\">open</option><option value=\"paid\">paid</option><option value=\"void\">void</option></select></label>\n  <label>Search <input [(ngModel)]=\"table.text\" placeholder=\"policy number\"></label>\n  <label><input type=\"checkbox\" [(ngModel)]=\"overdueOnly\" (change)=\"applyFilter()\"> Overdue only</label>\n  <table *ngIf=\"table.view().total\">\n    <tr><th (click)=\"table.sortBy('policyNo')\">Policy{{ table.indicator('policyNo') }}</th>\n      <th (click)=\"table.sortBy('amountCents')\">Amount{{ table.indicator('amountCents') }}</th><th>Paid</th><th>Balance</th>\n      <th (click)=\"table.sortBy('dueDate')\">Due{{ table.indicator('dueDate') }}</th><th>Status</th><th>Payment</th></tr>\n    <tr *ngFor=\"let i of table.view().items\" [class.overdue]=\"overdue(i)\">\n      <td>{{ i.policyNo }}</td><td>{{ money(i.amountCents) }}</td><td>{{ money(i.paidCents) }}</td><td>{{ money(balance(i)) }}</td>\n      <td>{{ i.dueDate }}</td><td>{{ i.status }}</td>\n      <td><span *ngIf=\"canPay && i.status === 'open'\">\n        <input [(ngModel)]=\"amounts[i.id]\" placeholder=\"0.00\" size=\"9\">\n        <button type=\"button\" (click)=\"pay(i)\" [disabled]=\"state.busy\">Pay</button></span></td></tr>\n  </table>\n  <p *ngIf=\"!table.view().total && !state.loading\">No invoices match.</p>\n  <app-pager [table]=\"table\"></app-pager>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], InvoicesComponent);
    return InvoicesComponent;
}());
export { InvoicesComponent };
