import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { passwordProblems } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "../../core/api.service";
import * as i2 from "../../core/session.service";
import * as i3 from "../../shared/loading.component";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
function UsersComponent_table_3_tr_15_Template(rf, ctx) { if (rf & 1) {
    const _r5 = i0.ɵɵgetCurrentView();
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
    i0.ɵɵelementStart(11, "td");
    i0.ɵɵelement(12, "input", 4, 5);
    i0.ɵɵelementStart(14, "button", 6);
    i0.ɵɵlistener("click", function UsersComponent_table_3_tr_15_Template_button_click_14_listener() { i0.ɵɵrestoreView(_r5); const u_r2 = ctx.$implicit; const _r3 = i0.ɵɵreference(13); const ctx_r4 = i0.ɵɵnextContext(2); ctx_r4.reset(u_r2, _r3.value); return _r3.value = ""; });
    i0.ɵɵtext(15, "Reset");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(16, "td");
    i0.ɵɵelementStart(17, "button", 6);
    i0.ɵɵlistener("click", function UsersComponent_table_3_tr_15_Template_button_click_17_listener() { i0.ɵɵrestoreView(_r5); const u_r2 = ctx.$implicit; const ctx_r6 = i0.ɵɵnextContext(2); return ctx_r6.toggle(u_r2); });
    i0.ɵɵtext(18);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const u_r2 = ctx.$implicit;
    const ctx_r1 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(u_r2.username);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(u_r2.fullName);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(u_r2.role);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(u_r2.active ? "yes" : "no");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(u_r2.lockedUntil);
    i0.ɵɵadvance(4);
    i0.ɵɵproperty("disabled", ctx_r1.state.busy);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("disabled", ctx_r1.state.busy || u_r2.id === ctx_r1.selfId);
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(u_r2.active ? "Disable" : "Enable");
} }
function UsersComponent_table_3_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "User");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Name");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Role");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "Active");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Locked until");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(12, "th");
    i0.ɵɵtext(13, "Reset password");
    i0.ɵɵelementEnd();
    i0.ɵɵelement(14, "th");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(15, UsersComponent_table_3_tr_15_Template, 19, 8, "tr", 3);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(15);
    i0.ɵɵproperty("ngForOf", ctx_r0.rows);
} }
export class UsersComponent {
    constructor(api, session) {
        this.api = api;
        this.session = session;
        this.state = new ActionState();
        this.rows = [];
    }
    get selfId() { return this.session.user ? this.session.user.id : -1; }
    ngOnInit() { this.load(); }
    load() { this.state.load(this.api.users(), r => this.rows = r); }
    toggle(u) {
        this.state.run(this.api.setUserActive(u.id, !u.active), u.username + (u.active ? ' disabled' : ' enabled'), () => this.load());
    }
    reset(u, password) {
        const problems = passwordProblems(password, u.username);
        if (problems.length) {
            this.state.show('Password needs: ' + problems.join(', '), 'error');
            return;
        }
        this.state.run(this.api.resetPassword(u.id, password), 'Password reset for ' + u.username);
    }
}
UsersComponent.ɵfac = function UsersComponent_Factory(t) { return new (t || UsersComponent)(i0.ɵɵdirectiveInject(i1.ApiService), i0.ɵɵdirectiveInject(i2.SessionService)); };
UsersComponent.ɵcmp = i0.ɵɵdefineComponent({ type: UsersComponent, selectors: [["app-users"]], decls: 5, vars: 4, consts: [[3, "active"], [4, "ngIf"], [3, "message", "kind"], [4, "ngFor", "ngForOf"], ["type", "password", "size", "12", "placeholder", "new password", "autocomplete", "new-password"], ["pw", ""], [3, "disabled", "click"]], template: function UsersComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "User administration");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(2, "app-loading", 0);
        i0.ɵɵtemplate(3, UsersComponent_table_3_Template, 16, 1, "table", 1);
        i0.ɵɵelement(4, "app-notice", 2);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i3.LoadingComponent, i4.NgIf, i5.NoticeComponent, i4.NgForOf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(UsersComponent, [{
        type: Component,
        args: [{
                selector: 'app-users',
                template: `
  <h2>User administration</h2>
  <app-loading [active]="state.loading"></app-loading>
  <table *ngIf="rows.length"><tr><th>User</th><th>Name</th><th>Role</th><th>Active</th><th>Locked until</th><th>Reset password</th><th></th></tr>
    <tr *ngFor="let u of rows"><td>{{ u.username }}</td><td>{{ u.fullName }}</td><td>{{ u.role }}</td><td>{{ u.active ? 'yes' : 'no' }}</td><td>{{ u.lockedUntil }}</td>
      <td><input #pw type="password" size="12" placeholder="new password" autocomplete="new-password">
        <button (click)="reset(u, pw.value); pw.value=''" [disabled]="state.busy">Reset</button></td>
      <td><button (click)="toggle(u)" [disabled]="state.busy || u.id === selfId">{{ u.active ? 'Disable' : 'Enable' }}</button></td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ApiService }, { type: i2.SessionService }]; }, null); })();
