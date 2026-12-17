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
var AuditComponent = /** @class */ (function () {
    function AuditComponent(api) {
        this.api = api;
        this.username = '';
        this.rows = [];
        this.searched = false;
        this.error = '';
    }
    AuditComponent.prototype.search = function () {
        var _this = this;
        this.api.audit(this.username).subscribe(function (r) { _this.rows = r; _this.searched = true; _this.error = ''; }, function (e) { _this.error = e.message; });
    };
    AuditComponent = __decorate([
        Component({
            selector: 'app-audit',
            template: "\n  <h2>Audit log</h2>\n  <form (ngSubmit)=\"search()\"><input name=\"u\" [(ngModel)]=\"username\" placeholder=\"Username (optional)\"><button>Search</button></form>\n  <p *ngIf=\"searched && !rows.length\">No audit entries.</p>\n  <table *ngIf=\"rows.length\"><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>\n    <tr *ngFor=\"let r of rows\"><td>{{ r.at }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr></table>\n  <app-notice [message]=\"error\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], AuditComponent);
    return AuditComponent;
}());
export { AuditComponent };
