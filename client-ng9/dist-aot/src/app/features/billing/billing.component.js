import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { invoiceBalance, invoiceLabel, totalOutstanding } from '../../core/helpers';
import { moneyValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "../../shared/loading.component";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
import * as i6 from "../../shared/money.pipe";
function BillingComponent_p_20_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No invoices.");
    i0.ɵɵelementEnd();
} }
function BillingComponent_table_21_tr_18_span_19_Template(rf, ctx) { if (rf & 1) {
    const _r8 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵelement(1, "input", 12, 13);
    i0.ɵɵelementStart(3, "button", 14);
    i0.ɵɵlistener("click", function BillingComponent_table_21_tr_18_span_19_Template_button_click_3_listener() { i0.ɵɵrestoreView(_r8); const _r5 = i0.ɵɵreference(2); const i_r3 = i0.ɵɵnextContext().$implicit; const ctx_r6 = i0.ɵɵnextContext(2); ctx_r6.pay(i_r3, _r5.value); return _r5.value = ""; });
    i0.ɵɵtext(4, "Pay");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r4 = i0.ɵɵnextContext(3);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("disabled", ctx_r4.state.busy);
} }
function BillingComponent_table_21_tr_18_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "td");
    i0.ɵɵtext(6);
    i0.ɵɵpipe(7, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "td");
    i0.ɵɵtext(9);
    i0.ɵɵpipe(10, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(11, "td");
    i0.ɵɵtext(12);
    i0.ɵɵpipe(13, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(14, "td");
    i0.ɵɵtext(15);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(16, "td");
    i0.ɵɵtext(17);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(18, "td");
    i0.ɵɵtemplate(19, BillingComponent_table_21_tr_18_span_19_Template, 5, 1, "span", 9);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const i_r3 = ctx.$implicit;
    const ctx_r2 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i_r3.id);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i_r3.policyNo);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(7, 8, i_r3.amountCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(10, 10, i_r3.paidCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(13, 12, ctx_r2.balance(i_r3)));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i_r3.dueDate);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r2.label(i_r3));
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("ngIf", i_r3.status === "open");
} }
function BillingComponent_table_21_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "Invoice");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Policy");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Amount");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Paid");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Balance");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(12, "th");
    i0.ɵɵtext(13, "Due");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(14, "th");
    i0.ɵɵtext(15, "Status");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(16, "th");
    i0.ɵɵtext(17, "Payment");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(18, BillingComponent_table_21_tr_18_Template, 20, 14, "tr", 11);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(18);
    i0.ɵɵproperty("ngForOf", ctx_r1.rows);
} }
export class BillingComponent {
    constructor(fb, api) {
        this.api = api;
        this.state = new ActionState();
        this.rows = [];
        this.filter = '';
        this.form = fb.group({ policyId: ['', [Validators.required, Validators.pattern(/^[1-9]\d*$/)]] });
    }
    get outstanding() { return totalOutstanding(this.rows); }
    balance(i) { return invoiceBalance(i); }
    label(i) { return invoiceLabel(i.status, invoiceBalance(i)); }
    ngOnInit() { this.load(); }
    load() { this.state.load(this.api.invoices(this.filter), r => this.rows = r); }
    create() {
        this.state.run(this.api.createInvoice(Number(this.form.value.policyId)), r => 'Invoice ' + r.invoiceId + ' created', () => { this.form.reset(); this.load(); });
    }
    pay(i, amount) {
        if (moneyValidator({ value: amount })) {
            this.state.show('Enter a valid amount such as 25.00', 'error');
            return;
        }
        this.state.run(this.api.payInvoice(i.id, amount), r => 'Paid. Balance ' + (r.balanceCents / 100).toFixed(2), () => this.load());
    }
}
BillingComponent.ɵfac = function BillingComponent_Factory(t) { return new (t || BillingComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService)); };
BillingComponent.ɵcmp = i0.ɵɵdefineComponent({ type: BillingComponent, selectors: [["app-billing"]], decls: 28, vars: 11, consts: [[3, "formGroup", "ngSubmit"], ["formControlName", "policyId"], [3, "disabled"], [3, "ngModel", "ngModelChange", "change"], ["value", ""], ["value", "open"], ["value", "paid"], ["value", "void"], [3, "active"], [4, "ngIf"], [3, "message", "kind"], [4, "ngFor", "ngForOf"], ["size", "8", "placeholder", "0.00"], ["amt", ""], [3, "disabled", "click"]], template: function BillingComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Billing");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0);
        i0.ɵɵlistener("ngSubmit", function BillingComponent_Template_form_ngSubmit_2_listener() { return ctx.create(); });
        i0.ɵɵelementStart(3, "label");
        i0.ɵɵtext(4, "Policy ID ");
        i0.ɵɵelement(5, "input", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(6, "button", 2);
        i0.ɵɵtext(7, "Create invoice");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(8, "label");
        i0.ɵɵtext(9, "Status ");
        i0.ɵɵelementStart(10, "select", 3);
        i0.ɵɵlistener("ngModelChange", function BillingComponent_Template_select_ngModelChange_10_listener($event) { return ctx.filter = $event; })("change", function BillingComponent_Template_select_change_10_listener() { return ctx.load(); });
        i0.ɵɵelementStart(11, "option", 4);
        i0.ɵɵtext(12, "All");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(13, "option", 5);
        i0.ɵɵtext(14, "Open");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(15, "option", 6);
        i0.ɵɵtext(16, "Paid");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(17, "option", 7);
        i0.ɵɵtext(18, "Void");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelement(19, "app-loading", 8);
        i0.ɵɵtemplate(20, BillingComponent_p_20_Template, 2, 0, "p", 9);
        i0.ɵɵtemplate(21, BillingComponent_table_21_Template, 19, 1, "table", 9);
        i0.ɵɵelementStart(22, "p");
        i0.ɵɵtext(23, "Outstanding on this list: ");
        i0.ɵɵelementStart(24, "b");
        i0.ɵɵtext(25);
        i0.ɵɵpipe(26, "cents");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelement(27, "app-notice", 10);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("formGroup", ctx.form);
        i0.ɵɵadvance(4);
        i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.state.busy);
        i0.ɵɵadvance(4);
        i0.ɵɵproperty("ngModel", ctx.filter);
        i0.ɵɵadvance(9);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", !ctx.rows.length && !ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(4);
        i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(26, 9, ctx.outstanding));
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.NgControlStatus, i1.FormControlName, i1.SelectControlValueAccessor, i1.NgModel, i1.NgSelectOption, i1.ɵangular_packages_forms_forms_x, i3.LoadingComponent, i4.NgIf, i5.NoticeComponent, i4.NgForOf], pipes: [i6.CentsPipe], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(BillingComponent, [{
        type: Component,
        args: [{
                selector: 'app-billing',
                template: `
  <h2>Billing</h2>
  <form [formGroup]="form" (ngSubmit)="create()">
    <label>Policy ID <input formControlName="policyId"></label>
    <button [disabled]="form.invalid || state.busy">Create invoice</button>
  </form>
  <label>Status <select [(ngModel)]="filter" (change)="load()">
    <option value="">All</option><option value="open">Open</option><option value="paid">Paid</option><option value="void">Void</option></select></label>
  <app-loading [active]="state.loading"></app-loading>
  <p *ngIf="!rows.length && !state.loading">No invoices.</p>
  <table *ngIf="rows.length"><tr><th>Invoice</th><th>Policy</th><th>Amount</th><th>Paid</th><th>Balance</th><th>Due</th><th>Status</th><th>Payment</th></tr>
    <tr *ngFor="let i of rows"><td>{{ i.id }}</td><td>{{ i.policyNo }}</td><td>{{ i.amountCents | cents }}</td><td>{{ i.paidCents | cents }}</td>
      <td>{{ balance(i) | cents }}</td><td>{{ i.dueDate }}</td><td>{{ label(i) }}</td>
      <td><span *ngIf="i.status === 'open'"><input #amt size="8" placeholder="0.00">
        <button (click)="pay(i, amt.value); amt.value=''" [disabled]="state.busy">Pay</button></span></td></tr></table>
  <p>Outstanding on this list: <b>{{ outstanding | cents }}</b></p>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }]; }, null); })();
