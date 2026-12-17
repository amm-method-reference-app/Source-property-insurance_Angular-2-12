import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "../../core/session.service";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
import * as i6 from "@angular/router";
function PoliciesComponent_p_16_span_2_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵtext(1, "(will be referred to underwriting)");
    i0.ɵɵelementEnd();
} }
function PoliciesComponent_p_16_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1);
    i0.ɵɵtemplate(2, PoliciesComponent_p_16_span_2_Template, 2, 0, "span", 6);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate1("Premium ", ctx_r0.money(ctx_r0.quote.premiumCents), " ");
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.quote.referred);
} }
function PoliciesComponent_p_28_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No policies.");
    i0.ɵɵelementEnd();
} }
function PoliciesComponent_table_29_tr_11_button_11_Template(rf, ctx) { if (rf & 1) {
    const _r11 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 13);
    i0.ɵɵlistener("click", function PoliciesComponent_table_29_tr_11_button_11_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r11); const p_r5 = i0.ɵɵnextContext().$implicit; const ctx_r9 = i0.ɵɵnextContext(2); return ctx_r9.decide(p_r5, "approve"); });
    i0.ɵɵtext(1, "Approve");
    i0.ɵɵelementEnd();
} }
function PoliciesComponent_table_29_tr_11_button_12_Template(rf, ctx) { if (rf & 1) {
    const _r14 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 13);
    i0.ɵɵlistener("click", function PoliciesComponent_table_29_tr_11_button_12_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r14); const p_r5 = i0.ɵɵnextContext().$implicit; const ctx_r12 = i0.ɵɵnextContext(2); return ctx_r12.decide(p_r5, "decline"); });
    i0.ɵɵtext(1, "Decline");
    i0.ɵɵelementEnd();
} }
function PoliciesComponent_table_29_tr_11_button_13_Template(rf, ctx) { if (rf & 1) {
    const _r17 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 13);
    i0.ɵɵlistener("click", function PoliciesComponent_table_29_tr_11_button_13_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r17); const p_r5 = i0.ɵɵnextContext().$implicit; const ctx_r15 = i0.ɵɵnextContext(2); return ctx_r15.cancel(p_r5); });
    i0.ɵɵtext(1, "Cancel");
    i0.ɵɵelementEnd();
} }
const _c0 = function (a1) { return ["/policy", a1]; };
function PoliciesComponent_table_29_tr_11_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵelementStart(2, "a", 11);
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "td");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "td");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "td");
    i0.ɵɵtext(9);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "td");
    i0.ɵɵtemplate(11, PoliciesComponent_table_29_tr_11_button_11_Template, 2, 0, "button", 12);
    i0.ɵɵtemplate(12, PoliciesComponent_table_29_tr_11_button_12_Template, 2, 0, "button", 12);
    i0.ɵɵtemplate(13, PoliciesComponent_table_29_tr_11_button_13_Template, 2, 0, "button", 12);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const p_r5 = ctx.$implicit;
    const ctx_r4 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(8, _c0, p_r5.id));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(p_r5.policyNo);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(p_r5.status);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r4.money(p_r5.coverageLimitCents));
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r4.money(p_r5.premiumCents));
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("ngIf", p_r5.status === "referred" && ctx_r4.session.can("admin", "underwriter"));
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", p_r5.status === "referred" && ctx_r4.session.can("admin", "underwriter"));
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", p_r5.status === "bound");
} }
function PoliciesComponent_table_29_Template(rf, ctx) { if (rf & 1) {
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
    i0.ɵɵelement(10, "th");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(11, PoliciesComponent_table_29_tr_11_Template, 14, 10, "tr", 10);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r2 = i0.ɵɵnextContext();
    i0.ɵɵadvance(11);
    i0.ɵɵproperty("ngForOf", ctx_r2.rows);
} }
export class PoliciesComponent {
    constructor(fb, api, session) {
        this.api = api;
        this.session = session;
        this.rows = [];
        this.quote = null;
        this.filter = '';
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
        this.form = fb.group({
            propertyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
            coverageLimit: ['', [Validators.required, moneyValidator]],
            effectiveDate: ['', dateValidator]
        });
        // Any edit invalidates a previous quote so a stale premium is never bound.
        this.form.valueChanges.subscribe(() => { this.quote = null; });
    }
    money(c) { return formatCents(c); }
    ngOnInit() { this.load(); }
    load() {
        this.api.policies(this.filter).subscribe(r => this.rows = r, e => this.show(e.message, 'error'));
    }
    doQuote() {
        const v = this.form.value;
        this.busy = true;
        this.api.quote(Number(v.propertyId), v.coverageLimit).subscribe(q => { this.busy = false; const saved = this.form.value; this.form.setValue(saved, { emitEvent: false }); this.quote = q; }, e => { this.busy = false; this.show(e.message, 'error'); });
    }
    doBind() {
        const v = this.form.value;
        this.busy = true;
        this.api.bind(Number(v.propertyId), v.coverageLimit, v.effectiveDate).subscribe(r => { this.busy = false; this.show('Created ' + r.policyNo + ' (' + r.status + ')', 'ok'); this.load(); }, e => { this.busy = false; this.show(e.message, 'error'); });
    }
    decide(p, d) {
        this.api.decideReferral(p.id, d).subscribe(() => { this.show(p.policyNo + ' ' + d + 'd', 'ok'); this.load(); }, e => this.show(e.message, 'error'));
    }
    cancel(p) {
        this.api.cancelPolicy(p.id).subscribe(() => { this.show(p.policyNo + ' cancelled', 'ok'); this.load(); }, e => this.show(e.message, 'error'));
    }
    show(m, k) { this.message = m; this.kind = k; }
}
PoliciesComponent.ɵfac = function PoliciesComponent_Factory(t) { return new (t || PoliciesComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.SessionService)); };
PoliciesComponent.ɵcmp = i0.ɵɵdefineComponent({ type: PoliciesComponent, selectors: [["app-policies"]], decls: 31, vars: 9, consts: [[3, "formGroup", "ngSubmit"], ["formControlName", "propertyId"], ["formControlName", "coverageLimit", "placeholder", "250000.00"], ["formControlName", "effectiveDate", "placeholder", "YYYY-MM-DD"], ["type", "submit", 3, "disabled"], ["type", "button", 3, "disabled", "click"], [4, "ngIf"], [3, "ngModel", "ngModelChange", "change"], ["value", ""], [3, "message", "kind"], [4, "ngFor", "ngForOf"], [3, "routerLink"], [3, "click", 4, "ngIf"], [3, "click"]], template: function PoliciesComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Policies");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function PoliciesComponent_Template_form_ngSubmit_2_listener() { return ctx.doQuote(); });
        i0.ɵɵelementStart(3, "label");
        i0.ɵɵtext(4, "Property ID ");
        i0.ɵɵelement(5, "input", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(6, "label");
        i0.ɵɵtext(7, "Coverage limit ");
        i0.ɵɵelement(8, "input", 2);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(9, "label");
        i0.ɵɵtext(10, "Effective date ");
        i0.ɵɵelement(11, "input", 3);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(12, "button", 4);
        i0.ɵɵtext(13, "Get quote");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(14, "button", 5);
        i0.ɵɵlistener("click", function PoliciesComponent_Template_button_click_14_listener() { return ctx.doBind(); });
        i0.ɵɵtext(15, "Bind");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(16, PoliciesComponent_p_16_Template, 3, 2, "p", 6);
        i0.ɵɵelementStart(17, "label");
        i0.ɵɵtext(18, "Status filter ");
        i0.ɵɵelementStart(19, "select", 7);
        i0.ɵɵlistener("ngModelChange", function PoliciesComponent_Template_select_ngModelChange_19_listener($event) { return ctx.filter = $event; })("change", function PoliciesComponent_Template_select_change_19_listener() { return ctx.load(); });
        i0.ɵɵelementStart(20, "option", 8);
        i0.ɵɵtext(21, "All");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(22, "option");
        i0.ɵɵtext(23, "bound");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(24, "option");
        i0.ɵɵtext(25, "referred");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(26, "option");
        i0.ɵɵtext(27, "cancelled");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(28, PoliciesComponent_p_28_Template, 2, 0, "p", 6);
        i0.ɵɵtemplate(29, PoliciesComponent_table_29_Template, 12, 1, "table", 6);
        i0.ɵɵelement(30, "app-notice", 9);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("formGroup", ctx.form);
        i0.ɵɵadvance(10);
        i0.ɵɵproperty("disabled", ctx.form.get("propertyId").invalid || ctx.form.get("coverageLimit").invalid || ctx.busy);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.busy || !ctx.quote);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngIf", ctx.quote);
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngModel", ctx.filter);
        i0.ɵɵadvance(9);
        i0.ɵɵproperty("ngIf", !ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.message)("kind", ctx.kind);
    } }, directives: [i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.NgControlStatus, i1.FormControlName, i4.NgIf, i1.SelectControlValueAccessor, i1.NgModel, i1.NgSelectOption, i1.ɵangular_packages_forms_forms_x, i5.NoticeComponent, i4.NgForOf, i6.RouterLinkWithHref], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(PoliciesComponent, [{
        type: Component,
        args: [{
                selector: 'app-policies',
                template: `
  <h2>Policies</h2>
  <form [formGroup]="form" (ngSubmit)="doQuote()">
    <label>Property ID <input formControlName="propertyId"></label>
    <label>Coverage limit <input formControlName="coverageLimit" placeholder="250000.00"></label>
    <label>Effective date <input formControlName="effectiveDate" placeholder="YYYY-MM-DD"></label>
    <button type="submit" [disabled]="form.get('propertyId').invalid || form.get('coverageLimit').invalid || busy">Get quote</button>
    <button type="button" (click)="doBind()" [disabled]="form.invalid || busy || !quote">Bind</button>
  </form>
  <p *ngIf="quote">Premium {{ money(quote.premiumCents) }} <span *ngIf="quote.referred">(will be referred to underwriting)</span></p>
  <label>Status filter <select [(ngModel)]="filter" (change)="load()">
    <option value="">All</option><option>bound</option><option>referred</option><option>cancelled</option></select></label>
  <p *ngIf="!rows.length">No policies.</p>
  <table *ngIf="rows.length"><tr><th>Policy</th><th>Status</th><th>Coverage</th><th>Premium</th><th></th></tr>
    <tr *ngFor="let p of rows"><td><a [routerLink]="['/policy', p.id]">{{ p.policyNo }}</a></td><td>{{ p.status }}</td><td>{{ money(p.coverageLimitCents) }}</td><td>{{ money(p.premiumCents) }}</td>
      <td><button *ngIf="p.status === 'referred' && session.can('admin','underwriter')" (click)="decide(p, 'approve')">Approve</button>
          <button *ngIf="p.status === 'referred' && session.can('admin','underwriter')" (click)="decide(p, 'decline')">Decline</button>
          <button *ngIf="p.status === 'bound'" (click)="cancel(p)">Cancel</button></td></tr></table>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }, { type: i3.SessionService }]; }, null); })();
