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
import { dashboardCards } from '../../core/dashboard';
var DashboardComponent = /** @class */ (function () {
    function DashboardComponent(api, session) {
        this.api = api;
        this.session = session;
        this.state = new ViewState();
        this.cards = [];
    }
    DashboardComponent.prototype.ngOnInit = function () { this.load(); };
    DashboardComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.dashboard(), function (d) { return _this.cards = dashboardCards(d); });
    };
    DashboardComponent = __decorate([
        Component({
            selector: 'app-dashboard',
            template: "\n  <h2>Dashboard</h2>\n  <p *ngIf=\"session.user\">Signed in as {{ session.user.fullName }} ({{ session.user.role }}).</p>\n  <app-state [state]=\"state\"></app-state>\n  <ul class=\"cards\" *ngIf=\"cards.length\">\n    <li *ngFor=\"let c of cards\"><a [routerLink]=\"c.link\"><strong>{{ c.value }}</strong><br>{{ c.label }}</a></li>\n  </ul>\n  <button type=\"button\" (click)=\"load()\" [disabled]=\"state.loading\">Refresh</button>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], DashboardComponent);
    return DashboardComponent;
}());
export { DashboardComponent };
