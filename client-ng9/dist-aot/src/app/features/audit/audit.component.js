import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "@angular/forms";
import * as i3 from "@angular/common";
import * as i4 from "../../shared/notice.component";
function AuditComponent_p_6_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No audit entries.");
    i0.ɵɵelementEnd();
} }
function AuditComponent_table_7_tr_12_Template(rf, ctx) { if (rf & 1) {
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
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const r_r3 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r3.at);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r3.username);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r3.action);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate2("", r_r3.entity, " ", r_r3.entity_id, "");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(r_r3.outcome);
} }
function AuditComponent_table_7_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "When");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "User");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Action");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Entity");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Outcome");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(12, AuditComponent_table_7_tr_12_Template, 11, 6, "tr", 4);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(12);
    i0.ɵɵproperty("ngForOf", ctx_r1.rows);
} }
export class AuditComponent {
    constructor(api) {
        this.api = api;
        this.username = '';
        this.rows = [];
        this.searched = false;
        this.error = '';
    }
    search() {
        this.api.audit(this.username).subscribe(r => { this.rows = r; this.searched = true; this.error = ''; }, e => { this.error = e.message; });
    }
}
AuditComponent.ɵfac = function AuditComponent_Factory(t) { return new (t || AuditComponent)(i0.ɵɵdirectiveInject(i1.ApiService)); };
AuditComponent.ɵcmp = i0.ɵɵdefineComponent({ type: AuditComponent, selectors: [["app-audit"]], decls: 9, vars: 4, consts: [[3, "ngSubmit"], ["name", "u", "placeholder", "Username (optional)", 3, "ngModel", "ngModelChange"], [4, "ngIf"], [3, "message"], [4, "ngFor", "ngForOf"]], template: function AuditComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Audit log");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function AuditComponent_Template_form_ngSubmit_2_listener() { return ctx.search(); });
        i0.ɵɵelementStart(3, "input", 1);
        i0.ɵɵlistener("ngModelChange", function AuditComponent_Template_input_ngModelChange_3_listener($event) { return ctx.username = $event; });
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(4, "button");
        i0.ɵɵtext(5, "Search");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(6, AuditComponent_p_6_Template, 2, 0, "p", 2);
        i0.ɵɵtemplate(7, AuditComponent_table_7_Template, 13, 1, "table", 2);
        i0.ɵɵelement(8, "app-notice", 3);
    } if (rf & 2) {
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngModel", ctx.username);
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngIf", ctx.searched && !ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.error);
    } }, directives: [i2.ɵangular_packages_forms_forms_y, i2.NgControlStatusGroup, i2.NgForm, i2.DefaultValueAccessor, i2.NgControlStatus, i2.NgModel, i3.NgIf, i4.NoticeComponent, i3.NgForOf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(AuditComponent, [{
        type: Component,
        args: [{
                selector: 'app-audit',
                template: `
  <h2>Audit log</h2>
  <form (ngSubmit)="search()"><input name="u" [(ngModel)]="username" placeholder="Username (optional)"><button>Search</button></form>
  <p *ngIf="searched && !rows.length">No audit entries.</p>
  <table *ngIf="rows.length"><tr><th>When</th><th>User</th><th>Action</th><th>Entity</th><th>Outcome</th></tr>
    <tr *ngFor="let r of rows"><td>{{ r.at }}</td><td>{{ r.username }}</td><td>{{ r.action }}</td><td>{{ r.entity }} {{ r.entity_id }}</td><td>{{ r.outcome }}</td></tr></table>
  <app-notice [message]="error"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }]; }, null); })();
