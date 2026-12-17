import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { passwordProblems } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "../../core/session.service";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
function AccountComponent_ul_14_li_1_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "li");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const p_r2 = ctx.$implicit;
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(p_r2);
} }
function AccountComponent_ul_14_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "ul");
    i0.ɵɵtemplate(1, AccountComponent_ul_14_li_1_Template, 2, 1, "li", 7);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngForOf", ctx_r0.problems);
} }
export class AccountComponent {
    constructor(fb, api, session) {
        this.api = api;
        this.session = session;
        this.state = new ActionState();
        this.form = fb.group({
            oldPassword: ['', Validators.required],
            newPassword: ['', Validators.required],
            repeat: ['', Validators.required]
        });
    }
    get problems() {
        const v = this.form.value;
        const out = v.newPassword ? passwordProblems(v.newPassword, this.session.user ? this.session.user.username : '') : [];
        if (v.repeat && v.repeat !== v.newPassword) {
            out.push('repeat must match');
        }
        return out;
    }
    change() {
        const v = this.form.value;
        this.state.run(this.api.changePassword(v.oldPassword, v.newPassword), 'Password changed', () => this.form.reset());
    }
}
AccountComponent.ɵfac = function AccountComponent_Factory(t) { return new (t || AccountComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.SessionService)); };
AccountComponent.ɵcmp = i0.ɵɵdefineComponent({ type: AccountComponent, selectors: [["app-account"]], decls: 18, vars: 8, consts: [[3, "formGroup", "ngSubmit"], ["type", "password", "formControlName", "oldPassword", "autocomplete", "current-password"], ["type", "password", "formControlName", "newPassword", "autocomplete", "new-password"], ["type", "password", "formControlName", "repeat", "autocomplete", "new-password"], [4, "ngIf"], [3, "disabled"], [3, "message", "kind"], [4, "ngFor", "ngForOf"]], template: function AccountComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "My account");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "p");
        i0.ɵɵtext(3);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(4, "form", 0);
        i0.ɵɵlistener("ngSubmit", function AccountComponent_Template_form_ngSubmit_4_listener() { return ctx.change(); });
        i0.ɵɵelementStart(5, "label");
        i0.ɵɵtext(6, "Current password ");
        i0.ɵɵelement(7, "input", 1);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(8, "label");
        i0.ɵɵtext(9, "New password ");
        i0.ɵɵelement(10, "input", 2);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(11, "label");
        i0.ɵɵtext(12, "Repeat new password ");
        i0.ɵɵelement(13, "input", 3);
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(14, AccountComponent_ul_14_Template, 2, 1, "ul", 4);
        i0.ɵɵelementStart(15, "button", 5);
        i0.ɵɵtext(16, "Change password");
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelement(17, "app-notice", 6);
    } if (rf & 2) {
        i0.ɵɵadvance(3);
        i0.ɵɵtextInterpolate3("", ctx.session.user == null ? null : ctx.session.user.fullName, " (", ctx.session.user == null ? null : ctx.session.user.username, "), role ", ctx.session.user == null ? null : ctx.session.user.role, "");
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("formGroup", ctx.form);
        i0.ɵɵadvance(10);
        i0.ɵɵproperty("ngIf", ctx.problems.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.problems.length > 0 || ctx.state.busy);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.NgControlStatus, i1.FormControlName, i4.NgIf, i5.NoticeComponent, i4.NgForOf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(AccountComponent, [{
        type: Component,
        args: [{
                selector: 'app-account',
                template: `
  <h2>My account</h2>
  <p>{{ session.user?.fullName }} ({{ session.user?.username }}), role {{ session.user?.role }}</p>
  <form [formGroup]="form" (ngSubmit)="change()">
    <label>Current password <input type="password" formControlName="oldPassword" autocomplete="current-password"></label>
    <label>New password <input type="password" formControlName="newPassword" autocomplete="new-password"></label>
    <label>Repeat new password <input type="password" formControlName="repeat" autocomplete="new-password"></label>
    <ul *ngIf="problems.length"><li *ngFor="let p of problems">{{ p }}</li></ul>
    <button [disabled]="form.invalid || problems.length > 0 || state.busy">Change password</button>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }, { type: i3.SessionService }]; }, null); })();
