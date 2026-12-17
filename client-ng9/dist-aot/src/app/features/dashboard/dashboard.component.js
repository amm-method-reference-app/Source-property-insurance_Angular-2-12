import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "../../shared/loading.component";
import * as i3 from "@angular/common";
import * as i4 from "../../shared/notice.component";
import * as i5 from "@angular/router";
import * as i6 from "../../shared/money.pipe";
function DashboardComponent_section_3_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "section", 4);
    i0.ɵɵelementStart(1, "a", 5);
    i0.ɵɵelementStart(2, "b");
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(4, " customers");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "a", 6);
    i0.ɵɵelementStart(6, "b");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(8, " bound policies");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "a", 6);
    i0.ɵɵelementStart(10, "b");
    i0.ɵɵtext(11);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(12, " awaiting referral");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(13, "a", 7);
    i0.ɵɵelementStart(14, "b");
    i0.ɵɵtext(15);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(16, " open claims");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(17, "a", 8);
    i0.ɵɵelementStart(18, "b");
    i0.ɵɵtext(19);
    i0.ɵɵpipe(20, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(21, " outstanding premium");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(22, "a", 9);
    i0.ɵɵelementStart(23, "b");
    i0.ɵɵtext(24);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(25, " open tasks");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(ctx_r0.data.customers);
    i0.ɵɵadvance(4);
    i0.ɵɵtextInterpolate(ctx_r0.data.boundPolicies);
    i0.ɵɵadvance(4);
    i0.ɵɵtextInterpolate(ctx_r0.data.referredPolicies);
    i0.ɵɵadvance(4);
    i0.ɵɵtextInterpolate(ctx_r0.data.openClaims);
    i0.ɵɵadvance(4);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(20, 6, ctx_r0.data.outstandingCents));
    i0.ɵɵadvance(5);
    i0.ɵɵtextInterpolate(ctx_r0.data.openTasks);
} }
export class DashboardComponent {
    constructor(api) {
        this.api = api;
        this.state = new ActionState();
        this.data = null;
    }
    ngOnInit() { this.load(); }
    load() { this.state.load(this.api.dashboard(), d => this.data = d); }
}
DashboardComponent.ɵfac = function DashboardComponent_Factory(t) { return new (t || DashboardComponent)(i0.ɵɵdirectiveInject(i1.ApiService)); };
DashboardComponent.ɵcmp = i0.ɵɵdefineComponent({ type: DashboardComponent, selectors: [["app-dashboard"]], decls: 7, vars: 5, consts: [[3, "active"], ["class", "tiles", 4, "ngIf"], [3, "disabled", "click"], [3, "message", "kind"], [1, "tiles"], ["routerLink", "/customers", 1, "tile"], ["routerLink", "/policies", 1, "tile"], ["routerLink", "/claims", 1, "tile"], ["routerLink", "/billing", 1, "tile"], ["routerLink", "/tasks", 1, "tile"]], template: function DashboardComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Dashboard");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(2, "app-loading", 0);
        i0.ɵɵtemplate(3, DashboardComponent_section_3_Template, 26, 8, "section", 1);
        i0.ɵɵelementStart(4, "button", 2);
        i0.ɵɵlistener("click", function DashboardComponent_Template_button_click_4_listener() { return ctx.load(); });
        i0.ɵɵtext(5, "Refresh");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(6, "app-notice", 3);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.data);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("disabled", ctx.state.loading);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i2.LoadingComponent, i3.NgIf, i4.NoticeComponent, i5.RouterLinkWithHref], pipes: [i6.CentsPipe], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(DashboardComponent, [{
        type: Component,
        args: [{
                selector: 'app-dashboard',
                template: `
  <h2>Dashboard</h2>
  <app-loading [active]="state.loading"></app-loading>
  <section class="tiles" *ngIf="data">
    <a class="tile" routerLink="/customers"><b>{{ data.customers }}</b> customers</a>
    <a class="tile" routerLink="/policies"><b>{{ data.boundPolicies }}</b> bound policies</a>
    <a class="tile" routerLink="/policies"><b>{{ data.referredPolicies }}</b> awaiting referral</a>
    <a class="tile" routerLink="/claims"><b>{{ data.openClaims }}</b> open claims</a>
    <a class="tile" routerLink="/billing"><b>{{ data.outstandingCents | cents }}</b> outstanding premium</a>
    <a class="tile" routerLink="/tasks"><b>{{ data.openTasks }}</b> open tasks</a>
  </section>
  <button (click)="load()" [disabled]="state.loading">Refresh</button>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }]; }, null); })();
