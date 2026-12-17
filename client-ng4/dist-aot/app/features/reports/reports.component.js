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
import { lossRatio, tally } from '../../core/helpers';
var ReportsComponent = (function () {
    function ReportsComponent(api) {
        this.api = api;
        this.csv = '';
        this.generatedAt = '';
        this.byStatus = [];
        this.claimStatus = [];
        this.ratio = 0;
        this.state = new BusyTracker();
    }
    ReportsComponent.prototype.run = function () {
        var _this = this;
        this.state.run(function () { return _this.api.policiesCsv(); }, function (t) {
            _this.csv = t;
            _this.api.policies().subscribe(function (p) { return _this.loadClaims(p); }, function (e) { return _this.state.fail(e.message); });
        });
    };
    ReportsComponent.prototype.loadClaims = function (policies) {
        var _this = this;
        this.api.claims().subscribe(function (claims) {
            _this.byStatus = tally(policies, function (p) { return p.status; }, function (p) { return p.premiumCents; });
            _this.claimStatus = tally(claims, function (c) { return c.status; }, function (c) { return c.reserveCents; });
            var bound = policies.filter(function (p) { return p.status === 'bound'; }).reduce(function (s, p) { return s + p.premiumCents; }, 0);
            _this.ratio = lossRatio(claims.reduce(function (s, c) { return s + c.paidCents; }, 0), bound);
            _this.generatedAt = new Date().toISOString();
        }, function (e) { return _this.state.fail(e.message); });
    };
    ReportsComponent.prototype.download = function () {
        var blob = new Blob([this.csv], { type: 'text/csv' });
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'policies.csv';
        a.click();
        URL.revokeObjectURL(a.href);
    };
    ReportsComponent = __decorate([
        Component({
            selector: 'app-reports',
            template: "\n  <h2>Reports</h2>\n  <button (click)=\"run()\" [disabled]=\"state.busy\">Generate reports</button>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p *ngIf=\"generatedAt\">Generated {{ generatedAt | dateTime }}</p>\n  <div *ngIf=\"generatedAt\">\n    <h3>Policies by status</h3>\n    <table><tr><th>Status</th><th>Count</th><th>Premium</th></tr>\n      <tr *ngFor=\"let t of byStatus\"><td>{{ t.label }}</td><td>{{ t.count }}</td><td>{{ t.cents | money }}</td></tr></table>\n    <h3>Claims by status</h3>\n    <table><tr><th>Status</th><th>Count</th><th>Reserve</th></tr>\n      <tr *ngFor=\"let t of claimStatus\"><td>{{ t.label }}</td><td>{{ t.count }}</td><td>{{ t.cents | money }}</td></tr></table>\n    <p>Loss ratio (paid claims / bound premium): <b>{{ ratio }}%</b></p>\n  </div>\n  <pre *ngIf=\"csv\">{{ csv }}</pre>\n  <button *ngIf=\"csv\" (click)=\"download()\">Download CSV</button>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], ReportsComponent);
    return ReportsComponent;
}());
export { ReportsComponent };
