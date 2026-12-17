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
var ReportsComponent = /** @class */ (function () {
    function ReportsComponent(api) {
        this.api = api;
        this.csv = '';
        this.generatedAt = '';
        this.error = '';
        this.busy = false;
    }
    ReportsComponent.prototype.run = function () {
        var _this = this;
        this.busy = true;
        this.api.policiesCsv().subscribe(function (t) { _this.csv = t; _this.generatedAt = new Date().toISOString(); _this.busy = false; }, function (e) { _this.error = e.message; _this.busy = false; });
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
            template: "\n  <h2>Reports</h2>\n  <button (click)=\"run()\" [disabled]=\"busy\">Generate policy report</button>\n  <p *ngIf=\"generatedAt\">Generated {{ generatedAt }}</p>\n  <pre *ngIf=\"csv\">{{ csv }}</pre>\n  <button *ngIf=\"csv\" (click)=\"download()\">Download CSV</button>\n  <app-notice [message]=\"error\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], ReportsComponent);
    return ReportsComponent;
}());
export { ReportsComponent };
