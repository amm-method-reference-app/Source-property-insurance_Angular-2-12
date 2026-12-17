import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { invoiceBalance, parseId, policyActions } from '../../core/helpers';
import { moneyValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
import * as i2 from "../../core/api.service";
import * as i3 from "../../core/session.service";
import * as i4 from "../../shared/loading.component";
import * as i5 from "@angular/common";
import * as i6 from "../../shared/notice.component";
import * as i7 from "../../shared/money.pipe";
function PolicyDetailComponent_section_1_span_15_Template(rf, ctx) { if (rf & 1) {
    const _r13 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵelement(1, "input", 6, 7);
    i0.ɵɵelementStart(3, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_span_15_Template_button_click_3_listener() { i0.ɵɵrestoreView(_r13); const _r11 = i0.ɵɵreference(2); const ctx_r12 = i0.ɵɵnextContext(2); return ctx_r12.endorse(_r11.value); });
    i0.ɵɵtext(4, "Endorse coverage");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("disabled", ctx_r1.state.busy);
} }
function PolicyDetailComponent_section_1_button_16_Template(rf, ctx) { if (rf & 1) {
    const _r15 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_button_16_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r15); const ctx_r14 = i0.ɵɵnextContext(2); return ctx_r14.renew(); });
    i0.ɵɵtext(1, "Renew");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r2 = i0.ɵɵnextContext(2);
    i0.ɵɵproperty("disabled", ctx_r2.state.busy);
} }
function PolicyDetailComponent_section_1_button_17_Template(rf, ctx) { if (rf & 1) {
    const _r17 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_button_17_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r17); const ctx_r16 = i0.ɵɵnextContext(2); return ctx_r16.invoice(); });
    i0.ɵɵtext(1, "Create invoice");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext(2);
    i0.ɵɵproperty("disabled", ctx_r3.state.busy);
} }
function PolicyDetailComponent_section_1_button_18_Template(rf, ctx) { if (rf & 1) {
    const _r19 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_button_18_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r19); const ctx_r18 = i0.ɵɵnextContext(2); return ctx_r18.cancel(); });
    i0.ɵɵtext(1, "Cancel policy");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r4 = i0.ɵɵnextContext(2);
    i0.ɵɵproperty("disabled", ctx_r4.state.busy);
} }
function PolicyDetailComponent_section_1_button_19_Template(rf, ctx) { if (rf & 1) {
    const _r21 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_button_19_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r21); const ctx_r20 = i0.ɵɵnextContext(2); return ctx_r20.reinstate(); });
    i0.ɵɵtext(1, "Reinstate");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r5 = i0.ɵɵnextContext(2);
    i0.ɵɵproperty("disabled", ctx_r5.state.busy);
} }
function PolicyDetailComponent_section_1_span_20_Template(rf, ctx) { if (rf & 1) {
    const _r23 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "span");
    i0.ɵɵelementStart(1, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_span_20_Template_button_click_1_listener() { i0.ɵɵrestoreView(_r23); const ctx_r22 = i0.ɵɵnextContext(2); return ctx_r22.decide("approve"); });
    i0.ɵɵtext(2, "Approve referral");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "button", 8);
    i0.ɵɵlistener("click", function PolicyDetailComponent_section_1_span_20_Template_button_click_3_listener() { i0.ɵɵrestoreView(_r23); const ctx_r24 = i0.ɵɵnextContext(2); return ctx_r24.decide("decline"); });
    i0.ɵɵtext(4, "Decline referral");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r6 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("disabled", ctx_r6.state.busy);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("disabled", ctx_r6.state.busy);
} }
function PolicyDetailComponent_section_1_p_23_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "None.");
    i0.ɵɵelementEnd();
} }
const _c0 = function (a2) { return ["/documents", "claim", a2]; };
function PolicyDetailComponent_section_1_table_24_tr_11_Template(rf, ctx) { if (rf & 1) {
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
    i0.ɵɵelementStart(12, "a", 3);
    i0.ɵɵtext(13, "Documents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const c_r26 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(c_r26.claimNo);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(c_r26.status);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(7, 5, c_r26.reserveCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(10, 7, c_r26.paidCents));
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(9, _c0, c_r26.id));
} }
function PolicyDetailComponent_section_1_table_24_Template(rf, ctx) { if (rf & 1) {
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
    i0.ɵɵelement(10, "th");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(11, PolicyDetailComponent_section_1_table_24_tr_11_Template, 14, 11, "tr", 9);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r8 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(11);
    i0.ɵɵproperty("ngForOf", ctx_r8.p.claims);
} }
function PolicyDetailComponent_section_1_p_27_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "None.");
    i0.ɵɵelementEnd();
} }
function PolicyDetailComponent_section_1_table_28_tr_12_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵtext(4);
    i0.ɵɵpipe(5, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "td");
    i0.ɵɵtext(7);
    i0.ɵɵpipe(8, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "td");
    i0.ɵɵtext(10);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(11, "td");
    i0.ɵɵtext(12);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const i_r28 = ctx.$implicit;
    const ctx_r27 = i0.ɵɵnextContext(3);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i_r28.id);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(5, 5, i_r28.amountCents));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind1(8, 7, ctx_r27.balance(i_r28)));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(i_r28.dueDate);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i_r28.status);
} }
function PolicyDetailComponent_section_1_table_28_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "#");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Amount");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Balance");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Due");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Status");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(12, PolicyDetailComponent_section_1_table_28_tr_12_Template, 13, 9, "tr", 9);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r10 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(12);
    i0.ɵɵproperty("ngForOf", ctx_r10.p.invoices);
} }
const _c1 = function (a1) { return ["/customer", a1]; };
const _c2 = function (a2) { return ["/documents", "policy", a2]; };
function PolicyDetailComponent_section_1_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "section");
    i0.ɵɵelementStart(1, "h2");
    i0.ɵɵtext(2);
    i0.ɵɵelementStart(3, "small");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "p");
    i0.ɵɵtext(6, "Customer ");
    i0.ɵɵelementStart(7, "a", 3);
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵtext(9);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "p");
    i0.ɵɵtext(11);
    i0.ɵɵpipe(12, "cents");
    i0.ɵɵpipe(13, "cents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(14, "div", 4);
    i0.ɵɵtemplate(15, PolicyDetailComponent_section_1_span_15_Template, 5, 1, "span", 1);
    i0.ɵɵtemplate(16, PolicyDetailComponent_section_1_button_16_Template, 2, 1, "button", 5);
    i0.ɵɵtemplate(17, PolicyDetailComponent_section_1_button_17_Template, 2, 1, "button", 5);
    i0.ɵɵtemplate(18, PolicyDetailComponent_section_1_button_18_Template, 2, 1, "button", 5);
    i0.ɵɵtemplate(19, PolicyDetailComponent_section_1_button_19_Template, 2, 1, "button", 5);
    i0.ɵɵtemplate(20, PolicyDetailComponent_section_1_span_20_Template, 5, 2, "span", 1);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(21, "h3");
    i0.ɵɵtext(22, "Claims");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(23, PolicyDetailComponent_section_1_p_23_Template, 2, 0, "p", 1);
    i0.ɵɵtemplate(24, PolicyDetailComponent_section_1_table_24_Template, 12, 1, "table", 1);
    i0.ɵɵelementStart(25, "h3");
    i0.ɵɵtext(26, "Invoices");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(27, PolicyDetailComponent_section_1_p_27_Template, 2, 0, "p", 1);
    i0.ɵɵtemplate(28, PolicyDetailComponent_section_1_table_28_Template, 13, 1, "table", 1);
    i0.ɵɵelementStart(29, "p");
    i0.ɵɵelementStart(30, "a", 3);
    i0.ɵɵtext(31, "Policy documents");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate1("Policy ", ctx_r0.p.policyNo, " ");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate1("(", ctx_r0.p.status, ")");
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(25, _c1, ctx_r0.p.customerId));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r0.p.customerName);
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate2(", property ", ctx_r0.p.address, " (built ", ctx_r0.p.yearBuilt, ")");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate4("Coverage ", i0.ɵɵpipeBind1(12, 21, ctx_r0.p.coverageLimitCents), ", premium ", i0.ɵɵpipeBind1(13, 23, ctx_r0.p.premiumCents), ", ", ctx_r0.p.effectiveDate, " to ", ctx_r0.p.expiryDate, "");
    i0.ɵɵadvance(4);
    i0.ɵɵproperty("ngIf", ctx_r0.actions.endorse);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.actions.renew);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.actions.invoice);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.actions.cancel);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.actions.reinstate);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.p.status === "referred" && ctx_r0.session.can("underwriter", "admin"));
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("ngIf", !ctx_r0.p.claims.length);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.p.claims.length);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("ngIf", !ctx_r0.p.invoices.length);
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngIf", ctx_r0.p.invoices.length);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(27, _c2, ctx_r0.p.id));
} }
export class PolicyDetailComponent {
    constructor(route, api, session) {
        this.route = route;
        this.api = api;
        this.session = session;
        this.state = new ActionState();
        this.p = null;
        this.id = 0;
    }
    get actions() {
        return policyActions(this.p ? this.p.status : 'quoted', this.session.user ? this.session.user.role : null);
    }
    balance(i) { return invoiceBalance(i); }
    ngOnInit() {
        this.route.paramMap.subscribe(m => {
            const id = parseId(m.get('id'));
            if (id === null) {
                this.state.show('Unknown policy', 'error');
                return;
            }
            this.id = id;
            this.load();
        });
    }
    load() { this.state.load(this.api.policy(this.id), p => this.p = p); }
    endorse(limit) {
        if (moneyValidator({ value: limit }) || !limit) {
            this.state.show('Enter a coverage limit such as 300000.00', 'error');
            return;
        }
        this.state.run(this.api.endorse(this.id, limit), r => 'Endorsed. New premium ' + (r.premiumCents / 100).toFixed(2), () => this.load());
    }
    renew() { this.state.run(this.api.renew(this.id), r => 'Renewal created: ' + r.policyNo, () => this.load()); }
    invoice() { this.state.run(this.api.createInvoice(this.id), r => 'Invoice ' + r.invoiceId + ' created', () => this.load()); }
    cancel() { this.state.run(this.api.cancelPolicy(this.id), 'Policy cancelled', () => this.load()); }
    reinstate() { this.state.run(this.api.reinstate(this.id), 'Policy reinstated', () => this.load()); }
    decide(d) { this.state.run(this.api.decideReferral(this.id, d), 'Referral ' + d + 'd', () => this.load()); }
}
PolicyDetailComponent.ɵfac = function PolicyDetailComponent_Factory(t) { return new (t || PolicyDetailComponent)(i0.ɵɵdirectiveInject(i1.ActivatedRoute), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.SessionService)); };
PolicyDetailComponent.ɵcmp = i0.ɵɵdefineComponent({ type: PolicyDetailComponent, selectors: [["app-policy-detail"]], decls: 3, vars: 4, consts: [[3, "active"], [4, "ngIf"], [3, "message", "kind"], [3, "routerLink"], [1, "actions"], [3, "disabled", "click", 4, "ngIf"], ["size", "12", "placeholder", "new limit"], ["lim", ""], [3, "disabled", "click"], [4, "ngFor", "ngForOf"]], template: function PolicyDetailComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelement(0, "app-loading", 0);
        i0.ɵɵtemplate(1, PolicyDetailComponent_section_1_Template, 32, 29, "section", 1);
        i0.ɵɵelement(2, "app-notice", 2);
    } if (rf & 2) {
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.p);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i4.LoadingComponent, i5.NgIf, i6.NoticeComponent, i1.RouterLinkWithHref, i5.NgForOf], pipes: [i7.CentsPipe], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(PolicyDetailComponent, [{
        type: Component,
        args: [{
                selector: 'app-policy-detail',
                template: `
  <app-loading [active]="state.loading"></app-loading>
  <section *ngIf="p">
    <h2>Policy {{ p.policyNo }} <small>({{ p.status }})</small></h2>
    <p>Customer <a [routerLink]="['/customer', p.customerId]">{{ p.customerName }}</a>, property {{ p.address }} (built {{ p.yearBuilt }})</p>
    <p>Coverage {{ p.coverageLimitCents | cents }}, premium {{ p.premiumCents | cents }}, {{ p.effectiveDate }} to {{ p.expiryDate }}</p>
    <div class="actions">
      <span *ngIf="actions.endorse"><input #lim size="12" placeholder="new limit">
        <button (click)="endorse(lim.value)" [disabled]="state.busy">Endorse coverage</button></span>
      <button *ngIf="actions.renew" (click)="renew()" [disabled]="state.busy">Renew</button>
      <button *ngIf="actions.invoice" (click)="invoice()" [disabled]="state.busy">Create invoice</button>
      <button *ngIf="actions.cancel" (click)="cancel()" [disabled]="state.busy">Cancel policy</button>
      <button *ngIf="actions.reinstate" (click)="reinstate()" [disabled]="state.busy">Reinstate</button>
      <span *ngIf="p.status === 'referred' && session.can('underwriter', 'admin')">
        <button (click)="decide('approve')" [disabled]="state.busy">Approve referral</button>
        <button (click)="decide('decline')" [disabled]="state.busy">Decline referral</button></span>
    </div>
    <h3>Claims</h3>
    <p *ngIf="!p.claims.length">None.</p>
    <table *ngIf="p.claims.length"><tr><th>Claim</th><th>Status</th><th>Reserve</th><th>Paid</th><th></th></tr>
      <tr *ngFor="let c of p.claims"><td>{{ c.claimNo }}</td><td>{{ c.status }}</td><td>{{ c.reserveCents | cents }}</td><td>{{ c.paidCents | cents }}</td>
        <td><a [routerLink]="['/documents', 'claim', c.id]">Documents</a></td></tr></table>
    <h3>Invoices</h3>
    <p *ngIf="!p.invoices.length">None.</p>
    <table *ngIf="p.invoices.length"><tr><th>#</th><th>Amount</th><th>Balance</th><th>Due</th><th>Status</th></tr>
      <tr *ngFor="let i of p.invoices"><td>{{ i.id }}</td><td>{{ i.amountCents | cents }}</td><td>{{ balance(i) | cents }}</td><td>{{ i.dueDate }}</td><td>{{ i.status }}</td></tr></table>
    <p><a [routerLink]="['/documents', 'policy', p.id]">Policy documents</a></p>
  </section>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ActivatedRoute }, { type: i2.ApiService }, { type: i3.SessionService }]; }, null); })();
