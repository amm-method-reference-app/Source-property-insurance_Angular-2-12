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
import { toCsv } from '../../core/csv';
import { auditCsvRows, paginate, sortBy } from '../../core/helpers';
var AuditComponent = (function () {
    function AuditComponent(api) {
        this.api = api;
        this.username = '';
        this.outcome = '';
        this.rows = [];
        this.searched = false;
        this.page = 0;
        this.pageSize = 25;
        this.state = new BusyTracker();
    }
    Object.defineProperty(AuditComponent.prototype, "shown", {
        get: function () {
            var _this = this;
            return sortBy(this.rows.filter(function (r) { return !_this.outcome || r.outcome === _this.outcome; }), 'id', 'desc');
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(AuditComponent.prototype, "pageRows", {
        get: function () { return paginate(this.shown, this.page, this.pageSize); },
        enumerable: true,
        configurable: true
    });
    AuditComponent.prototype.search = function () {
        var _this = this;
        this.page = 0;
        this.state.run(function () { return _this.api.audit(_this.username); }, function (r) { _this.rows = r; _this.searched = true; });
    };
    AuditComponent.prototype.download = function () {
        var csv = toCsv(['When', 'User', 'Action', 'Entity', 'Outcome'], auditCsvRows(this.shown));
        var a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
        a.download = 'audit.csv';
        a.click();
        URL.revokeObjectURL(a.href);
    };
    AuditComponent = __decorate([
        Component({
            selector: 'app-audit',
            template: "\n  <h2>Audit log</h2>\n  <form (ngSubmit)=\"search()\"><input name=\"u\" [(ngModel)]=\"username\" placeholder=\"Username (optional)\"><button [disabled]=\"state.busy\">Search</button>\n    <label>Outcome <select name=\"o\" [(ngModel)]=\"outcome\" (change)=\"page = 0\"><option value=\"\">All</option><option value=\"ok\">ok</option><option value=\"denied\">denied</option><option value=\"error\">error</option></select></label></form>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p *ngIf=\"searched && !shown.length\">No audit entries.</p>\n  <table *ngIf=\"shown.length\"><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>\n    <tr *ngFor=\"let r of pageRows\"><td>{{ r.at | dateTime }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr></table>\n  <app-pager [page]=\"page\" [total]=\"shown.length\" [size]=\"pageSize\" (pageChange)=\"page = $event\"></app-pager>\n  <button type=\"button\" *ngIf=\"shown.length\" (click)=\"download()\">Download CSV</button>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], AuditComponent);
    return AuditComponent;
}());
export { AuditComponent };
