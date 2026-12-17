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
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { describeJob, lastRuns } from '../../core/job-info';
import { formatTimestamp } from '../../core/dates';
var JobsComponent = /** @class */ (function () {
    function JobsComponent(api) {
        this.api = api;
        this.state = new ViewState();
        this.table = new TableView(['job', 'outcome'], 10);
        this.names = [];
        this.last = {};
    }
    JobsComponent.prototype.ngOnInit = function () { this.load(); };
    JobsComponent.prototype.describe = function (n) { return describeJob(n); };
    JobsComponent.prototype.stamp = function (v) { return formatTimestamp(v); };
    JobsComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.jobs(), function (l) { _this.names = l.jobs; _this.last = lastRuns(l.runs); _this.table.setRows(l.runs); });
    };
    JobsComponent.prototype.run = function (name) {
        var _this = this;
        this.state.submit(this.api.runJob(name), function (r) { return r.job + ' finished: ' + r.affected + ' affected'; }, function () { return _this.load(); });
    };
    JobsComponent = __decorate([
        Component({
            selector: 'app-jobs',
            template: "\n  <h2>Batch jobs</h2>\n  <app-state [state]=\"state\"></app-state>\n  <table *ngIf=\"names.length\">\n    <tr><th>Job</th><th>What it does</th><th>Last run</th><th></th></tr>\n    <tr *ngFor=\"let n of names\"><td>{{ n }}</td><td>{{ describe(n) }}</td>\n      <td>{{ last[n] ? stamp(last[n].startedAt) + ' (' + last[n].affected + ' affected)' : 'never' }}</td>\n      <td><button type=\"button\" (click)=\"run(n)\" [disabled]=\"state.busy\">Run</button></td></tr>\n  </table>\n  <h3>Run history</h3>\n  <label>Search <input [(ngModel)]=\"table.text\"></label>\n  <table *ngIf=\"table.view().total\">\n    <tr><th (click)=\"table.sortBy('startedAt')\">Started{{ table.indicator('startedAt') }}</th><th>Job</th><th>Affected</th><th>Outcome</th></tr>\n    <tr *ngFor=\"let r of table.view().items\"><td>{{ stamp(r.startedAt) }}</td><td>{{ r.job }}</td><td>{{ r.affected }}</td><td>{{ r.outcome }}</td></tr>\n  </table>\n  <p *ngIf=\"!table.view().total\">No runs recorded.</p>\n  <app-pager [table]=\"table\"></app-pager>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], JobsComponent);
    return JobsComponent;
}());
export { JobsComponent };
