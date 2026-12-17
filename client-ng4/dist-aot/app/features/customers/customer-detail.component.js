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
import { BusyTracker } from '../../shared/busy';
var CustomerDetailComponent = (function () {
    function CustomerDetailComponent(api, route) {
        this.api = api;
        this.route = route;
        this.c = null;
        this.state = new BusyTracker();
    }
    CustomerDetailComponent.prototype.ngOnInit = function () {
        var _this = this;
        this.route.params.subscribe(function (p) {
            var id = Number(p['id']);
            _this.state.run(function () { return _this.api.customer(id); }, function (c) { _this.c = c; });
        });
    };
    CustomerDetailComponent = __decorate([
        Component({
            selector: 'app-customer-detail',
            template: "\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <div *ngIf=\"c\">\n    <h2>{{ c.fullName }}</h2>\n    <p>{{ c.email }} <span *ngIf=\"c.phone\">&middot; {{ c.phone }}</span></p>\n    <h3>Properties</h3>\n    <table><tr><th>ID</th><th>Address</th><th>Type</th><th>Built</th><th></th></tr>\n      <tr *ngFor=\"let p of c.properties\"><td>{{ p.id }}</td><td>{{ p.address }}</td><td>{{ p.propertyType }}</td><td>{{ p.yearBuilt }}</td>\n        <td><a routerLink=\"/policies\" [queryParams]=\"{ propertyId: p.id }\">Quote</a></td></tr></table>\n    <h3>Policies</h3>\n    <p *ngIf=\"!c.policies.length\">No policies yet.</p>\n    <table *ngIf=\"c.policies.length\"><tr><th>Policy</th><th>Status</th><th>Term</th><th>Premium</th></tr>\n      <tr *ngFor=\"let p of c.policies\"><td><a [routerLink]=\"['/policies', p.id]\">{{ p.policyNo }}</a></td>\n        <td [class]=\"p.status | statusClass\">{{ p.status }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td><td>{{ p.premiumCents | money }}</td></tr></table>\n    <app-document-list entity=\"customer\" [entityId]=\"c.id\"></app-document-list>\n  </div>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>\n  <p><a routerLink=\"/customers\">Back to customers</a></p>"
        }),
        __metadata("design:paramtypes", [ApiService, ActivatedRoute])
    ], CustomerDetailComponent);
    return CustomerDetailComponent;
}());
export { CustomerDetailComponent };
