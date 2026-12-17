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
import { ViewState } from '../../core/view-state';
import { formatCents } from '../../core/money';
var CustomerDetailComponent = /** @class */ (function () {
    function CustomerDetailComponent(route, api) {
        this.route = route;
        this.api = api;
        this.state = new ViewState();
        this.c = null;
    }
    CustomerDetailComponent.prototype.money = function (v) { return formatCents(v); };
    CustomerDetailComponent.prototype.ngOnInit = function () {
        var _this = this;
        this.state.load(this.api.customer(Number(this.route.snapshot.paramMap.get('id'))), function (d) { return _this.c = d; });
    };
    CustomerDetailComponent = __decorate([
        Component({
            selector: 'app-customer-detail',
            template: "\n  <p><a routerLink=\"/customers\">Back to customers</a></p>\n  <app-state [state]=\"state\"></app-state>\n  <section *ngIf=\"c\">\n    <h2>{{ c.fullName }}</h2>\n    <p>Email {{ c.email || 'none' }}; phone {{ c.phone || 'none' }}</p>\n    <h3>Properties</h3>\n    <ul><li *ngFor=\"let pr of c.properties\">{{ pr.address }} ({{ pr.propertyType }}, built {{ pr.yearBuilt }}, id {{ pr.id }})</li></ul>\n    <h3>Policies</h3>\n    <p *ngIf=\"!c.policies.length\">None.</p>\n    <table *ngIf=\"c.policies.length\"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th>Term</th></tr>\n      <tr *ngFor=\"let p of c.policies\"><td><a [routerLink]=\"['/policies', p.id]\">{{ p.policyNo }}</a></td><td>{{ p.status }}</td>\n        <td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td></tr></table>\n  </section>"
        }),
        __metadata("design:paramtypes", [ActivatedRoute, ApiService])
    ], CustomerDetailComponent);
    return CustomerDetailComponent;
}());
export { CustomerDetailComponent };
