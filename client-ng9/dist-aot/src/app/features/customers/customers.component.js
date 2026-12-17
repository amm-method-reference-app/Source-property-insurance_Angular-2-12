import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "../../core/session.service";
import * as i3 from "@angular/forms";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
import * as i6 from "@angular/router";
function CustomersComponent_p_6_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No customers match.");
    i0.ɵɵelementEnd();
} }
const _c0 = function (a1) { return ["/customer", a1]; };
function CustomersComponent_table_7_tr_8_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵelementStart(4, "a", 6);
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "td");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const r_r4 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r4.id);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(4, _c0, r_r4.id));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(r_r4.fullName);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r4.email);
} }
function CustomersComponent_table_7_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "ID");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Name");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Email");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(8, CustomersComponent_table_7_tr_8_Template, 8, 6, "tr", 5);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(8);
    i0.ɵɵproperty("ngForOf", ctx_r1.rows);
} }
function CustomersComponent_a_10_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "a", 7);
    i0.ɵɵtext(1, "New customer");
    i0.ɵɵelementEnd();
} }
export class CustomersComponent {
    constructor(api, session) {
        this.api = api;
        this.session = session;
        this.q = '';
        this.rows = [];
        this.loading = false;
        this.error = '';
    }
    get canWrite() { return this.session.can('admin', 'underwriter', 'agent'); }
    ngOnInit() { this.search(); }
    search() {
        this.loading = true;
        this.error = '';
        this.api.customers(this.q).subscribe(r => { this.rows = r; this.loading = false; }, e => { this.error = e.message; this.loading = false; });
    }
}
CustomersComponent.ɵfac = function CustomersComponent_Factory(t) { return new (t || CustomersComponent)(i0.ɵɵdirectiveInject(i1.ApiService), i0.ɵɵdirectiveInject(i2.SessionService)); };
CustomersComponent.ɵcmp = i0.ɵɵdefineComponent({ type: CustomersComponent, selectors: [["app-customers"]], decls: 11, vars: 5, consts: [[3, "ngSubmit"], ["name", "q", "placeholder", "Name or email", 3, "ngModel", "ngModelChange"], [4, "ngIf"], [3, "message"], ["routerLink", "/customers/new", 4, "ngIf"], [4, "ngFor", "ngForOf"], [3, "routerLink"], ["routerLink", "/customers/new"]], template: function CustomersComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Customers");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function CustomersComponent_Template_form_ngSubmit_2_listener() { return ctx.search(); });
        i0.ɵɵelementStart(3, "input", 1);
        i0.ɵɵlistener("ngModelChange", function CustomersComponent_Template_input_ngModelChange_3_listener($event) { return ctx.q = $event; });
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(4, "button");
        i0.ɵɵtext(5, "Search");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(6, CustomersComponent_p_6_Template, 2, 0, "p", 2);
        i0.ɵɵtemplate(7, CustomersComponent_table_7_Template, 9, 1, "table", 2);
        i0.ɵɵelement(8, "app-notice", 3);
        i0.ɵɵelementStart(9, "p");
        i0.ɵɵtemplate(10, CustomersComponent_a_10_Template, 2, 0, "a", 4);
        i0.ɵɵelementEnd();
    } if (rf & 2) {
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngModel", ctx.q);
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngIf", !ctx.rows.length && !ctx.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.error);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngIf", ctx.canWrite);
    } }, directives: [i3.ɵangular_packages_forms_forms_y, i3.NgControlStatusGroup, i3.NgForm, i3.DefaultValueAccessor, i3.NgControlStatus, i3.NgModel, i4.NgIf, i5.NoticeComponent, i4.NgForOf, i6.RouterLinkWithHref], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CustomersComponent, [{
        type: Component,
        args: [{
                selector: 'app-customers',
                template: `
  <h2>Customers</h2>
  <form (ngSubmit)="search()"><input name="q" [(ngModel)]="q" placeholder="Name or email"><button>Search</button></form>
  <p *ngIf="!rows.length && !loading">No customers match.</p>
  <table *ngIf="rows.length"><tr><th>ID</th><th>Name</th><th>Email</th></tr>
    <tr *ngFor="let r of rows"><td>{{ r.id }}</td><td><a [routerLink]="['/customer', r.id]">{{ r.fullName }}</a></td><td>{{ r.email }}</td></tr></table>
  <app-notice [message]="error"></app-notice>
  <p><a routerLink="/customers/new" *ngIf="canWrite">New customer</a></p>`
            }]
    }], function () { return [{ type: i1.ApiService }, { type: i2.SessionService }]; }, null); })();
