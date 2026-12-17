import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "@angular/common";
import * as i3 from "../../shared/notice.component";
function ReportsComponent_p_4_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate1("Generated ", ctx_r0.generatedAt, "");
} }
function ReportsComponent_pre_5_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "pre");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r1.csv);
} }
function ReportsComponent_button_6_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 4);
    i0.ɵɵlistener("click", function ReportsComponent_button_6_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r4); const ctx_r3 = i0.ɵɵnextContext(); return ctx_r3.download(); });
    i0.ɵɵtext(1, "Download CSV");
    i0.ɵɵelementEnd();
} }
export class ReportsComponent {
    constructor(api) {
        this.api = api;
        this.csv = '';
        this.generatedAt = '';
        this.error = '';
        this.busy = false;
    }
    run() {
        this.busy = true;
        this.api.policiesCsv().subscribe(t => { this.csv = t; this.generatedAt = new Date().toISOString(); this.busy = false; }, e => { this.error = e.message; this.busy = false; });
    }
    download() {
        const blob = new Blob([this.csv], { type: 'text/csv' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'policies.csv';
        a.click();
        URL.revokeObjectURL(a.href);
    }
}
ReportsComponent.ɵfac = function ReportsComponent_Factory(t) { return new (t || ReportsComponent)(i0.ɵɵdirectiveInject(i1.ApiService)); };
ReportsComponent.ɵcmp = i0.ɵɵdefineComponent({ type: ReportsComponent, selectors: [["app-reports"]], decls: 8, vars: 5, consts: [[3, "disabled", "click"], [4, "ngIf"], [3, "click", 4, "ngIf"], [3, "message"], [3, "click"]], template: function ReportsComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Reports");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "button", 0);
        i0.ɵɵlistener("click", function ReportsComponent_Template_button_click_2_listener() { return ctx.run(); });
        i0.ɵɵtext(3, "Generate policy report");
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(4, ReportsComponent_p_4_Template, 2, 1, "p", 1);
        i0.ɵɵtemplate(5, ReportsComponent_pre_5_Template, 2, 1, "pre", 1);
        i0.ɵɵtemplate(6, ReportsComponent_button_6_Template, 2, 0, "button", 2);
        i0.ɵɵelement(7, "app-notice", 3);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("disabled", ctx.busy);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngIf", ctx.generatedAt);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.csv);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.csv);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.error);
    } }, directives: [i2.NgIf, i3.NoticeComponent], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(ReportsComponent, [{
        type: Component,
        args: [{
                selector: 'app-reports',
                template: `
  <h2>Reports</h2>
  <button (click)="run()" [disabled]="busy">Generate policy report</button>
  <p *ngIf="generatedAt">Generated {{ generatedAt }}</p>
  <pre *ngIf="csv">{{ csv }}</pre>
  <button *ngIf="csv" (click)="download()">Download CSV</button>
  <app-notice [message]="error"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }]; }, null); })();
