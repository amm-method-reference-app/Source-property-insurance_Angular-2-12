import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { formatCents } from '../../core/money';
import { moneyValidator, dateValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "@angular/common";
import * as i4 from "../../shared/notice.component";
function ClaimsComponent_table_17_tr_12_Template(rf, ctx) { if (rf & 1) {
    const _r6 = i0.ɵɵgetCurrentView();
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
    i0.ɵɵelement(10, "input", 9, 10);
    i0.ɵɵelementStart(12, "button", 11);
    i0.ɵɵlistener("click", function ClaimsComponent_table_17_tr_12_Template_button_click_12_listener() { i0.ɵɵrestoreView(_r6); const c_r3 = ctx.$implicit; const _r4 = i0.ɵɵreference(11); const ctx_r5 = i0.ɵɵnextContext(2); ctx_r5.pay(c_r3, _r4.value); return _r4.value = ""; });
    i0.ɵɵtext(13, "Pay");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const c_r3 = ctx.$implicit;
    const ctx_r2 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(c_r3.claimNo);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(c_r3.status);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r2.money(c_r3.reserveCents));
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r2.money(c_r3.paidCents));
    i0.ɵɵadvance(4);
    i0.ɵɵproperty("disabled", ctx_r2.busy);
} }
function ClaimsComponent_table_17_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "Claim");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Status");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Reserve");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Paid");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Pay");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(12, ClaimsComponent_table_17_tr_12_Template, 14, 5, "tr", 8);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(12);
    i0.ɵɵproperty("ngForOf", ctx_r0.rows);
} }
function ClaimsComponent_p_18_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No claims.");
    i0.ɵɵelementEnd();
} }
export class ClaimsComponent {
    constructor(fb, api) {
        this.api = api;
        this.rows = [];
        this.busy = false;
        this.message = '';
        this.kind = 'ok';
        this.form = fb.group({
            policyId: ['', [Validators.required, Validators.pattern(/^\d+$/)]],
            lossDate: ['', dateValidator],
            description: ['', Validators.required],
            reserve: ['', [Validators.required, moneyValidator]]
        });
    }
    money(c) { return formatCents(c); }
    ngOnInit() { this.load(); }
    load() { this.api.claims().subscribe(r => this.rows = r, e => this.show(e.message, 'error')); }
    file() {
        if (this.busy) {
            return;
        }
        const v = this.form.value;
        this.busy = true;
        this.api.fileClaim(Number(v.policyId), v.lossDate, v.description, v.reserve).subscribe(r => { this.busy = false; this.show('Filed ' + r.claimNo, 'ok'); this.form.reset(); this.load(); }, e => { this.busy = false; this.show(e.message, 'error'); });
    }
    pay(c, amount) {
        this.busy = true;
        this.api.payClaim(c.id, amount).subscribe(() => { this.busy = false; this.show('Payment recorded for ' + c.claimNo, 'ok'); this.load(); }, e => { this.busy = false; this.show(e.message, 'error'); });
    }
    show(m, k) { this.message = m; this.kind = k; }
}
ClaimsComponent.ɵfac = function ClaimsComponent_Factory(t) { return new (t || ClaimsComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService)); };
ClaimsComponent.ɵcmp = i0.ɵɵdefineComponent({ type: ClaimsComponent, selectors: [["app-claims"]], decls: 20, vars: 6, consts: [[3, "formGroup", "ngSubmit"], ["formControlName", "policyId"], ["formControlName", "lossDate", "placeholder", "YYYY-MM-DD"], ["formControlName", "description"], ["formControlName", "reserve"], [3, "disabled"], [4, "ngIf"], [3, "message", "kind"], [4, "ngFor", "ngForOf"], ["size", "8", "placeholder", "0.00"], ["amt", ""], [3, "disabled", "click"]], template: function ClaimsComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Claims");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function ClaimsComponent_Template_form_ngSubmit_2_listener() { return ctx.file(); });
        i0.ɵɵelementStart(3, "label");
        i0.ɵɵtext(4, "Policy ID ");
        i0.ɵɵelement(5, "input", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(6, "label");
        i0.ɵɵtext(7, "Loss date ");
        i0.ɵɵelement(8, "input", 2);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(9, "label");
        i0.ɵɵtext(10, "Description ");
        i0.ɵɵelement(11, "input", 3);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(12, "label");
        i0.ɵɵtext(13, "Reserve ");
        i0.ɵɵelement(14, "input", 4);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(15, "button", 5);
        i0.ɵɵtext(16, "File claim");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(17, ClaimsComponent_table_17_Template, 13, 1, "table", 6);
        i0.ɵɵtemplate(18, ClaimsComponent_p_18_Template, 2, 0, "p", 6);
        i0.ɵɵelement(19, "app-notice", 7);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("formGroup", ctx.form);
        i0.ɵɵadvance(13);
        i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.busy);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", !ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.message)("kind", ctx.kind);
    } }, directives: [i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.NgControlStatus, i1.FormControlName, i3.NgIf, i4.NoticeComponent, i3.NgForOf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(ClaimsComponent, [{
        type: Component,
        args: [{
                selector: 'app-claims',
                template: `
  <h2>Claims</h2>
  <form [formGroup]="form" (ngSubmit)="file()">
    <label>Policy ID <input formControlName="policyId"></label>
    <label>Loss date <input formControlName="lossDate" placeholder="YYYY-MM-DD"></label>
    <label>Description <input formControlName="description"></label>
    <label>Reserve <input formControlName="reserve"></label>
    <button [disabled]="form.invalid || busy">File claim</button>
  </form>
  <table *ngIf="rows.length"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th>Pay</th></tr>
    <tr *ngFor="let c of rows"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ money(c.reserveCents) }}</td><td>{{ money(c.paidCents) }}</td>
      <td><input #amt size="8" placeholder="0.00"><button (click)="pay(c, amt.value); amt.value=''" [disabled]="busy">Pay</button></td></tr></table>
  <p *ngIf="!rows.length">No claims.</p>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }]; }, null); })();
