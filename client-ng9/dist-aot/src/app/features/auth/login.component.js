import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "../../core/session.service";
import * as i3 from "@angular/router";
import * as i4 from "@angular/forms";
import * as i5 from "../../shared/notice.component";
export class LoginComponent {
    constructor(api, session, router) {
        this.api = api;
        this.session = session;
        this.router = router;
        this.username = '';
        this.password = '';
        this.busy = false;
        this.error = '';
    }
    submit() {
        if (this.busy) {
            return;
        } // duplicate-submission guard
        this.busy = true;
        this.error = '';
        this.api.login(this.username, this.password).subscribe(r => { this.session.start(r.token, r.user); this.password = ''; this.router.navigate(['/dashboard']); }, e => { this.error = e.message; this.busy = false; this.password = ''; }, () => { this.busy = false; });
    }
}
LoginComponent.ɵfac = function LoginComponent_Factory(t) { return new (t || LoginComponent)(i0.ɵɵdirectiveInject(i1.ApiService), i0.ɵɵdirectiveInject(i2.SessionService), i0.ɵɵdirectiveInject(i3.Router)); };
LoginComponent.ɵcmp = i0.ɵɵdefineComponent({ type: LoginComponent, selectors: [["app-login"]], decls: 13, vars: 5, consts: [["autocomplete", "off", 3, "ngSubmit"], ["f", "ngForm"], ["name", "username", "required", "", "autofocus", "", 3, "ngModel", "ngModelChange"], ["name", "password", "type", "password", "required", "", 3, "ngModel", "ngModelChange"], ["type", "submit", 3, "disabled"], [3, "message"]], template: function LoginComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Sign in");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(2, "form", 0, 1);
        i0.ɵɵlistener("ngSubmit", function LoginComponent_Template_form_ngSubmit_2_listener() { return ctx.submit(); });
        i0.ɵɵelementStart(4, "label");
        i0.ɵɵtext(5, "Username ");
        i0.ɵɵelementStart(6, "input", 2);
        i0.ɵɵlistener("ngModelChange", function LoginComponent_Template_input_ngModelChange_6_listener($event) { return ctx.username = $event; });
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(7, "label");
        i0.ɵɵtext(8, "Password ");
        i0.ɵɵelementStart(9, "input", 3);
        i0.ɵɵlistener("ngModelChange", function LoginComponent_Template_input_ngModelChange_9_listener($event) { return ctx.password = $event; });
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(10, "button", 4);
        i0.ɵɵtext(11);
        i0.ɵɵelementEnd();
        i0.ɵɵelementEnd();
        i0.ɵɵelement(12, "app-notice", 5);
    } if (rf & 2) {
        const _r0 = i0.ɵɵreference(3);
        i0.ɵɵadvance(6);
        i0.ɵɵproperty("ngModel", ctx.username);
        i0.ɵɵadvance(3);
        i0.ɵɵproperty("ngModel", ctx.password);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("disabled", ctx.busy || !_r0.valid);
        i0.ɵɵadvance(1);
        i0.ɵɵtextInterpolate(ctx.busy ? "Signing in..." : "Sign in");
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.error);
    } }, directives: [i4.ɵangular_packages_forms_forms_y, i4.NgControlStatusGroup, i4.NgForm, i4.DefaultValueAccessor, i4.RequiredValidator, i4.NgControlStatus, i4.NgModel, i5.NoticeComponent], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(LoginComponent, [{
        type: Component,
        args: [{
                selector: 'app-login',
                template: `
  <h2>Sign in</h2>
  <form (ngSubmit)="submit()" #f="ngForm" autocomplete="off">
    <label>Username <input name="username" [(ngModel)]="username" required autofocus></label>
    <label>Password <input name="password" type="password" [(ngModel)]="password" required></label>
    <button type="submit" [disabled]="busy || !f.valid">{{ busy ? 'Signing in...' : 'Sign in' }}</button>
  </form>
  <app-notice [message]="error"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }, { type: i2.SessionService }, { type: i3.Router }]; }, null); })();
