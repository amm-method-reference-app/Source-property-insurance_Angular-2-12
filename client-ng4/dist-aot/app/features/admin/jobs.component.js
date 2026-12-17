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
import { jobLabel } from '../../core/helpers';
var JobsComponent = (function () {
    function JobsComponent(api) {
        this.api = api;
        this.jobs = [];
        this.runs = [];
        this.state = new BusyTracker();
    }
    JobsComponent.prototype.label = function (name) { return jobLabel(name); };
    JobsComponent.prototype.ngOnInit = function () { this.load(); };
    JobsComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.jobs(); }, function (l) { _this.jobs = l.jobs; _this.runs = l.runs; });
    };
    JobsComponent.prototype.run = function (name) {
        var _this = this;
        this.state.run(function () { return _this.api.runJob(name); }, function (r) {
            _this.api.jobs().subscribe(function (l) { _this.runs = l.runs; _this.state.ok(jobLabel(r.job) + ': ' + r.affected + ' affected'); }, function (e) { return _this.state.fail(e.message); });
        });
    };
    JobsComponent = __decorate([
        Component({
            selector: 'app-jobs',
            template: "\n  <h2>Batch jobs</h2>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <ul class=\"jobs\"><li *ngFor=\"let j of jobs\">{{ label(j) }}\n    <button type=\"button\" (click)=\"run(j)\" [disabled]=\"state.busy\">Run now</button></li></ul>\n  <h3>Recent runs</h3>\n  <p *ngIf=\"!runs.length\">No runs yet.</p>\n  <table *ngIf=\"runs.length\"><tr><th>Job</th><th>Started</th><th>Affected</th><th>Outcome</th><th>Detail</th></tr>\n    <tr *ngFor=\"let r of runs\"><td>{{ label(r.job) }}</td><td>{{ r.startedAt | dateTime }}</td><td>{{ r.affected }}</td>\n      <td [class]=\"r.outcome | statusClass\">{{ r.outcome }}</td><td>{{ r.detail }}</td></tr></table>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], JobsComponent);
    return JobsComponent;
}());
export { JobsComponent };
