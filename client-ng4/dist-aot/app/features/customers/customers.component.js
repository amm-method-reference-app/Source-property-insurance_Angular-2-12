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
import { matchesText, nextDir, paginate, sortBy } from '../../core/helpers';
var CustomersComponent = (function () {
    function CustomersComponent(api, session) {
        this.api = api;
        this.session = session;
        this.q = '';
        this.narrow = '';
        this.rows = [];
        this.sortKey = 'id';
        this.dir = 'asc';
        this.page = 0;
        this.pageSize = 15;
        this.state = new BusyTracker();
    }
    Object.defineProperty(CustomersComponent.prototype, "canWrite", {
        get: function () { return this.session.can('admin', 'underwriter', 'agent'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(CustomersComponent.prototype, "shown", {
        get: function () {
            var _this = this;
            var f = this.rows.filter(function (r) { return matchesText([r.fullName, r.email, String(r.id)], _this.narrow); });
            return sortBy(f, this.sortKey, this.dir);
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(CustomersComponent.prototype, "pageRows", {
        get: function () { return paginate(this.shown, this.page, this.pageSize); },
        enumerable: true,
        configurable: true
    });
    CustomersComponent.prototype.ngOnInit = function () { this.search(); };
    CustomersComponent.prototype.search = function () {
        var _this = this;
        this.page = 0;
        this.state.run(function () { return _this.api.customers(_this.q); }, function (r) { _this.rows = r; });
    };
    CustomersComponent.prototype.sortOn = function (key) { this.dir = nextDir(this.sortKey, key, this.dir); this.sortKey = key; };
    CustomersComponent = __decorate([
        Component({
            selector: 'app-customers',
            template: "\n  <h2>Customers</h2>\n  <form (ngSubmit)=\"search()\"><input name=\"q\" [(ngModel)]=\"q\" placeholder=\"Search name or email\"><button [disabled]=\"state.busy\">Search</button></form>\n  <label>Narrow results <input name=\"narrow\" [(ngModel)]=\"narrow\" (input)=\"page = 0\" placeholder=\"Filter this list\"></label>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p *ngIf=\"!shown.length && !state.busy\">No customers match.</p>\n  <table *ngIf=\"shown.length\">\n    <tr><th app-sort key=\"id\" label=\"ID\" [active]=\"sortKey\" [dir]=\"dir\" (sort)=\"sortOn($event)\"></th>\n      <th app-sort key=\"fullName\" label=\"Name\" [active]=\"sortKey\" [dir]=\"dir\" (sort)=\"sortOn($event)\"></th>\n      <th app-sort key=\"email\" label=\"Email\" [active]=\"sortKey\" [dir]=\"dir\" (sort)=\"sortOn($event)\"></th></tr>\n    <tr *ngFor=\"let r of pageRows\"><td>{{ r.id }}</td><td><a [routerLink]=\"['/customers', r.id]\">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr></table>\n  <p>{{ shown.length }} of {{ rows.length }} shown</p>\n  <app-pager [page]=\"page\" [total]=\"shown.length\" [size]=\"pageSize\" (pageChange)=\"page = $event\"></app-pager>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>\n  <p><a routerLink=\"/customers/new\" *ngIf=\"canWrite\">New customer</a></p>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], CustomersComponent);
    return CustomersComponent;
}());
export { CustomersComponent };
