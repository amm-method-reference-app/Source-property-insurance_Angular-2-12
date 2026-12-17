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
var CustomersComponent = /** @class */ (function () {
    function CustomersComponent(api, session) {
        this.api = api;
        this.session = session;
        this.q = '';
        this.rows = [];
        this.loading = false;
        this.error = '';
    }
    Object.defineProperty(CustomersComponent.prototype, "canWrite", {
        get: function () { return this.session.can('admin', 'underwriter', 'agent'); },
        enumerable: true,
        configurable: true
    });
    CustomersComponent.prototype.ngOnInit = function () { this.search(); };
    CustomersComponent.prototype.search = function () {
        var _this = this;
        this.loading = true;
        this.error = '';
        this.api.customers(this.q).subscribe(function (r) { _this.rows = r; _this.loading = false; }, function (e) { _this.error = e.message; _this.loading = false; });
    };
    CustomersComponent = __decorate([
        Component({
            selector: 'app-customers',
            template: "\n  <h2>Customers</h2>\n  <form (ngSubmit)=\"search()\"><input name=\"q\" [(ngModel)]=\"q\" placeholder=\"Name or email\"><button>Search</button></form>\n  <p *ngIf=\"!rows.length && !loading\">No customers match.</p>\n  <table *ngIf=\"rows.length\"><tr><th>ID</th><th>Name</th><th>Email</th></tr>\n    <tr *ngFor=\"let r of rows\"><td>{{ r.id }}</td><td><a [routerLink]=\"['/customers', r.id]\">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr></table>\n  <app-notice [message]=\"error\"></app-notice>\n  <p><a routerLink=\"/customers/new\" *ngIf=\"canWrite\">New customer</a></p>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], CustomersComponent);
    return CustomersComponent;
}());
export { CustomersComponent };
