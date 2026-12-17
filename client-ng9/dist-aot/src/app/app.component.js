import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './core/session.service';
import { ApiService } from './core/api.service';
import { menuFor } from './core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "./core/session.service";
import * as i2 from "./core/api.service";
import * as i3 from "@angular/router";
import * as i4 from "@angular/common";
function AppComponent_nav_5_a_1_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "a", 3);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const m_r2 = ctx.$implicit;
    i0.ɵɵproperty("routerLink", m_r2.path);
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(m_r2.label);
} }
function AppComponent_nav_5_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "nav");
    i0.ɵɵtemplate(1, AppComponent_nav_5_a_1_Template, 2, 2, "a", 1);
    i0.ɵɵelementStart(2, "span");
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "button", 2);
    i0.ɵɵlistener("click", function AppComponent_nav_5_Template_button_click_4_listener() { i0.ɵɵrestoreView(_r4); const ctx_r3 = i0.ɵɵnextContext(); return ctx_r3.logout(); });
    i0.ɵɵtext(5, "Sign out");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("ngForOf", ctx_r0.menu);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate2("", ctx_r0.session.user == null ? null : ctx_r0.session.user.fullName, " (", ctx_r0.session.user == null ? null : ctx_r0.session.user.role, ")");
} }
export class AppComponent {
    constructor(session, api, router) {
        this.session = session;
        this.api = api;
        this.router = router;
    }
    get menu() { return menuFor(this.session.user ? this.session.user.role : null); }
    logout() {
        const done = () => { this.session.clear(); this.router.navigate(['/login']); };
        this.api.logout().subscribe(done, done);
    }
}
AppComponent.ɵfac = function AppComponent_Factory(t) { return new (t || AppComponent)(i0.ɵɵdirectiveInject(i1.SessionService), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.Router)); };
AppComponent.ɵcmp = i0.ɵɵdefineComponent({ type: AppComponent, selectors: [["app-root"]], decls: 8, vars: 1, consts: [[4, "ngIf"], ["routerLinkActive", "active", 3, "routerLink", 4, "ngFor", "ngForOf"], [3, "click"], ["routerLinkActive", "active", 3, "routerLink"]], template: function AppComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "header");
        i0.ɵɵelementStart(1, "strong");
        i0.ɵɵtext(2, "Property Insurance Demo");
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(3, "small");
        i0.ɵɵtext(4, "(synthetic data, Angular 9)");
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(5, AppComponent_nav_5_Template, 6, 3, "nav", 0);
        i0.ɵɵelementEnd();
        i0.ɵɵelementStart(6, "main");
        i0.ɵɵelement(7, "router-outlet");
        i0.ɵɵelementEnd();
    } if (rf & 2) {
        i0.ɵɵadvance(5);
        i0.ɵɵproperty("ngIf", ctx.session.isLoggedIn);
    } }, directives: [i4.NgIf, i3.RouterOutlet, i4.NgForOf, i3.RouterLinkWithHref, i3.RouterLinkActive], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(AppComponent, [{
        type: Component,
        args: [{
                selector: 'app-root',
                template: `
  <header><strong>Property Insurance Demo</strong> <small>(synthetic data, Angular 9)</small>
    <nav *ngIf="session.isLoggedIn">
      <a *ngFor="let m of menu" [routerLink]="m.path" routerLinkActive="active">{{ m.label }}</a>
      <span>{{ session.user?.fullName }} ({{ session.user?.role }})</span>
      <button (click)="logout()">Sign out</button>
    </nav></header>
  <main><router-outlet></router-outlet></main>`
            }]
    }], function () { return [{ type: i1.SessionService }, { type: i2.ApiService }, { type: i3.Router }]; }, null); })();
