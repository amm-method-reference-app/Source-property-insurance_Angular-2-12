import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { jobSummary, lastRunOf } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "../../shared/loading.component";
import * as i3 from "@angular/common";
import * as i4 from "../../shared/notice.component";
function JobsComponent_tr_14_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "td");
    i0.ɵɵtext(6);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "td");
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "td");
    i0.ɵɵelementStart(10, "button", 4);
    i0.ɵɵlistener("click", function JobsComponent_tr_14_Template_button_click_10_listener() { i0.ɵɵrestoreView(_r4); const j_r2 = ctx.$implicit; const ctx_r3 = i0.ɵɵnextContext(); return ctx_r3.run(j_r2); });
    i0.ɵɵtext(11, "Run now");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const j_r2 = ctx.$implicit;
    const ctx_r0 = i0.ɵɵnextContext();
    var tmp_1_0 = null;
    var tmp_2_0 = null;
    var tmp_3_0 = null;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(j_r2);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate((tmp_1_0 = ctx_r0.last(j_r2)) == null ? null : tmp_1_0.startedAt);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate((tmp_2_0 = ctx_r0.last(j_r2)) == null ? null : tmp_2_0.outcome);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate((tmp_3_0 = ctx_r0.last(j_r2)) == null ? null : tmp_3_0.affected);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("disabled", ctx_r0.state.busy);
} }
function JobsComponent_table_17_tr_14_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "td");
    i0.ɵɵtext(6);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "td");
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "td");
    i0.ɵɵtext(10);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(11, "td");
    i0.ɵɵtext(12);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const r_r6 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.id);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.job);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.startedAt);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.outcome);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.affected);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r6.detail);
} }
function JobsComponent_table_17_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "#");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Job");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Started");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Outcome");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Affected");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(12, "th");
    i0.ɵɵtext(13, "Detail");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(14, JobsComponent_table_17_tr_14_Template, 13, 6, "tr", 1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(14);
    i0.ɵɵproperty("ngForOf", ctx_r1.runs);
} }
export class JobsComponent {
    constructor(api) {
        this.api = api;
        this.state = new ActionState();
        this.jobs = [];
        this.runs = [];
    }
    get summary() { return jobSummary(this.runs); }
    last(job) { return lastRunOf(this.runs, job); }
    ngOnInit() { this.load(); }
    load() { this.state.load(this.api.jobs(), v => { this.jobs = v.jobs; this.runs = v.runs; }); }
    run(job) {
        this.state.run(this.api.runJob(job), r => r.job + ': ' + r.outcome + ', ' + r.affected + ' affected', () => this.load());
    }
}
JobsComponent.ɵfac = function JobsComponent_Factory(t) { return new (t || JobsComponent)(i0.ɵɵdirectiveInject(i1.ApiService)); };
JobsComponent.ɵcmp = i0.ɵɵdefineComponent({ type: JobsComponent, selectors: [["app-jobs"]], decls: 19, vars: 8, consts: [[3, "active"], [4, "ngFor", "ngForOf"], [4, "ngIf"], [3, "message", "kind"], [3, "disabled", "click"]], template: function JobsComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Batch jobs");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(2, "app-loading", 0);
        i0.ɵɵelementStart(3, "table");
        i0.ɵɵelementStart(4, "tr");
        i0.ɵɵelementStart(5, "th");
        i0.ɵɵtext(6, "Job");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(7, "th");
        i0.ɵɵtext(8, "Last run");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(9, "th");
        i0.ɵɵtext(10, "Outcome");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(11, "th");
        i0.ɵɵtext(12, "Affected");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(13, "th");
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(14, JobsComponent_tr_14_Template, 12, 5, "tr", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(15, "p");
        i0.ɵɵtext(16);
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(17, JobsComponent_table_17_Template, 15, 1, "table", 2);
        i0.ɵɵelement(18, "app-notice", 3);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(12);
        i0.ɵɵproperty("ngForOf", ctx.jobs);
        i0.ɵɵadvance(2);
        i0.ɵɵtextInterpolate3("History: ", ctx.summary.ok, " succeeded, ", ctx.summary.failed, " failed, ", ctx.summary.affected, " records changed.");
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.runs.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i2.LoadingComponent, i3.NgForOf, i3.NgIf, i4.NoticeComponent], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(JobsComponent, [{
        type: Component,
        args: [{
                selector: 'app-jobs',
                template: `
  <h2>Batch jobs</h2>
  <app-loading [active]="state.loading"></app-loading>
  <table><tr><th>Job</th><th>Last run</th><th>Outcome</th><th>Affected</th><th></th></tr>
    <tr *ngFor="let j of jobs"><td>{{ j }}</td><td>{{ last(j)?.startedAt }}</td><td>{{ last(j)?.outcome }}</td><td>{{ last(j)?.affected }}</td>
      <td><button (click)="run(j)" [disabled]="state.busy">Run now</button></td></tr></table>
  <p>History: {{ summary.ok }} succeeded, {{ summary.failed }} failed, {{ summary.affected }} records changed.</p>
  <table *ngIf="runs.length"><tr><th>#</th><th>Job</th><th>Started</th><th>Outcome</th><th>Affected</th><th>Detail</th></tr>
    <tr *ngFor="let r of runs"><td>{{ r.id }}</td><td>{{ r.job }}</td><td>{{ r.startedAt }}</td><td>{{ r.outcome }}</td><td>{{ r.affected }}</td><td>{{ r.detail }}</td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }]; }, null); })();
