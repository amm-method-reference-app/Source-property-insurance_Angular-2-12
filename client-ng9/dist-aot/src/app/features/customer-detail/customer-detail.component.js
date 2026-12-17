import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { parseId } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
import * as i2 from "../../core/api.service";
import * as i3 from "../../shared/loading.component";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
import * as i6 from "../../shared/money.pipe";
function CustomerDetailComponent_section_1_tr_19_Template(rf, ctx) { if (rf & 1) {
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
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const pr_r4 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(pr_r4.id);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(pr_r4.address);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(pr_r4.propertyType);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(pr_r4.yearBuilt);
} }
function CustomerDetailComponent_section_1_p_22_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "None.");
    i0.ɵɵelementEnd();
} }
const _c0 = function (a1) { return ["/policy", a1]; };
function CustomerDetailComponent_section_1_table_23_tr_12_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵelementStart(2, "a", 3);
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "td");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "td");
    i0.ɵɵtext(7);
    i0.ɵɵpipe(8, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "td");
    i0.ɵɵtext(10);
    i0.ɵɵpipe(11, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(12, "td");
    i0.ɵɵtext(13);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const p_r6 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(11, _c0, p_r6.id));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(p_r6.policyNo);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(p_r6.status);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(8, 7, p_r6.coverageLimitCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(11, 9, p_r6.premiumCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate2("", p_r6.effectiveDate, " to ", p_r6.expiryDate, "");
} }
function CustomerDetailComponent_section_1_table_23_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "Policy");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Status");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Coverage");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Premium");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Term");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(12, CustomerDetailComponent_section_1_table_23_tr_12_Template, 14, 13, "tr", 4);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(12);
    i0.ɵɵproperty("ngForOf", ctx_r3.c.policies);
} }
const _c1 = function (a2) { return ["/documents", "customer", a2]; };
function CustomerDetailComponent_section_1_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "section");
    i0.ɵɵelementStart(1, "h2");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "p");
    i0.ɵɵtext(4);
    i0.ɵɵelementStart(5, "a", 3);
    i0.ɵɵtext(6, "Documents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "h3");
    i0.ɵɵtext(8, "Properties");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "table");
    i0.ɵɵelementStart(10, "tr");
    i0.ɵɵelementStart(11, "th");
    i0.ɵɵtext(12, "ID");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(13, "th");
    i0.ɵɵtext(14, "Address");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(15, "th");
    i0.ɵɵtext(16, "Type");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(17, "th");
    i0.ɵɵtext(18, "Built");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(19, CustomerDetailComponent_section_1_tr_19_Template, 9, 4, "tr", 4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(20, "h3");
    i0.ɵɵtext(21, "Policies");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(22, CustomerDetailComponent_section_1_p_22_Template, 2, 0, "p", 1);
    i0.ɵɵtemplate(23, CustomerDetailComponent_section_1_table_23_Template, 13, 1, "table", 1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r0.c.fullName);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate2("", ctx_r0.c.email, " | ", ctx_r0.c.phone, " | ");
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(7, _c1, ctx_r0.c.id));
    i0.ɵɵadvance(14);
    i0.ɵɵproperty("ngForOf", ctx_r0.c.properties);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("ngIf", !ctx_r0.c.policies.length);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.c.policies.length);
} }
export class CustomerDetailComponent {
    constructor(route, api) {
        this.route = route;
        this.api = api;
        this.state = new ActionState();
        this.c = null;
    }
    ngOnInit() {
        this.route.paramMap.subscribe(m => {
            const id = parseId(m.get('id'));
            if (id === null) {
                this.state.show('Unknown customer', 'error');
                return;
            }
            this.state.load(this.api.customer(id), c => this.c = c);
        });
    }
}
CustomerDetailComponent.ɵfac = function CustomerDetailComponent_Factory(t) { return new (t || CustomerDetailComponent)(i0.ɵɵdirectiveInject(i1.ActivatedRoute), i0.ɵɵdirectiveInject(i2.ApiService)); };
CustomerDetailComponent.ɵcmp = i0.ɵɵdefineComponent({ type: CustomerDetailComponent, selectors: [["app-customer-detail"]], decls: 3, vars: 4, consts: [[3, "active"], [4, "ngIf"], [3, "message", "kind"], [3, "routerLink"], [4, "ngFor", "ngForOf"]], template: function CustomerDetailComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelement(0, "app-loading", 0);
        i0.ɵɵtemplate(1, CustomerDetailComponent_section_1_Template, 24, 9, "section", 1);
        i0.ɵɵelement(2, "app-notice", 2);
    } if (rf & 2) {
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.c);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i3.LoadingComponent, i4.NgIf, i5.NoticeComponent, i1.RouterLinkWithHref, i4.NgForOf], pipes: [i6.CentsPipe], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CustomerDetailComponent, [{
        type: Component,
        args: [{
                selector: 'app-customer-detail',
                template: `
  <app-loading [active]="state.loading"></app-loading>
  <section *ngIf="c">
    <h2>{{ c.fullName }}</h2>
    <p>{{ c.email }} | {{ c.phone }} | <a [routerLink]="['/documents', 'customer', c.id]">Documents</a></p>
    <h3>Properties</h3>
    <table><tr><th>ID</th><th>Address</th><th>Type</th><th>Built</th></tr>
      <tr *ngFor="let pr of c.properties"><td>{{ pr.id }}</td><td>{{ pr.address }}</td><td>{{ pr.propertyType }}</td><td>{{ pr.yearBuilt }}</td></tr></table>
    <h3>Policies</h3>
    <p *ngIf="!c.policies.length">None.</p>
    <table *ngIf="c.policies.length"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th>Term</th></tr>
      <tr *ngFor="let p of c.policies"><td><a [routerLink]="['/policy', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td>
        <td>{{ p.coverageLimitCents | cents }}</td><td>{{ p.premiumCents | cents }}</td><td>{{ p.effectiveDate }} to {{ p.expiryDate }}</td></tr></table>
  </section>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ActivatedRoute }, { type: i2.ApiService }]; }, null); })();
