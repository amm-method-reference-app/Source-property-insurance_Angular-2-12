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
import { sortTasks } from '../../core/helpers';
var DashboardComponent = (function () {
    function DashboardComponent(api, session) {
        this.api = api;
        this.session = session;
        this.data = null;
        this.myTasks = [];
        this.state = new BusyTracker();
    }
    DashboardComponent.prototype.ngOnInit = function () { this.load(); };
    DashboardComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.dashboard(); }, function (d) { _this.data = d; _this.loadTasks(); });
    };
    DashboardComponent.prototype.loadTasks = function () {
        var _this = this;
        this.api.tasks(true).subscribe(function (rows) { _this.myTasks = sortTasks(rows).filter(function (t) { return t.status === 'open'; }).slice(0, 5); }, function (e) { return _this.state.fail(e.message); });
    };
    DashboardComponent = __decorate([
        Component({
            selector: 'app-dashboard',
            template: "\n  <h2>Dashboard</h2>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <div *ngIf=\"data\" class=\"cards\">\n    <a class=\"card\" routerLink=\"/customers\">Customers<b>{{ data.customers }}</b></a>\n    <a class=\"card\" routerLink=\"/policies\">Bound policies<b>{{ data.boundPolicies }}</b></a>\n    <a class=\"card\" routerLink=\"/policies\" [queryParams]=\"{ status: 'referred' }\">Referred<b>{{ data.referredPolicies }}</b></a>\n    <a class=\"card\" routerLink=\"/claims\">Open claims<b>{{ data.openClaims }}</b></a>\n    <a class=\"card\" routerLink=\"/billing\">Outstanding<b>{{ data.outstandingCents | money }}</b></a>\n    <a class=\"card\" routerLink=\"/tasks\">Open tasks<b>{{ data.openTasks }}</b></a>\n  </div>\n  <h3>My open tasks</h3>\n  <p *ngIf=\"!myTasks.length\">You have no open tasks.</p>\n  <ul><li *ngFor=\"let t of myTasks\">{{ t.title }} <small *ngIf=\"t.dueDate\">due {{ t.dueDate }}</small></li></ul>\n  <button type=\"button\" (click)=\"load()\" [disabled]=\"state.busy\">Refresh</button>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], DashboardComponent);
    return DashboardComponent;
}());
export { DashboardComponent };
