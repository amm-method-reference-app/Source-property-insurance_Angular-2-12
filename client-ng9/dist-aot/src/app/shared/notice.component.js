import { Component, Input } from '@angular/core';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common";
function NoticeComponent_div_0_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 1);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵclassMap("notice " + ctx_r0.kind);
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r0.message);
} }
export class NoticeComponent {
    constructor() {
        this.message = '';
        this.kind = 'error';
    }
}
NoticeComponent.ɵfac = function NoticeComponent_Factory(t) { return new (t || NoticeComponent)(); };
NoticeComponent.ɵcmp = i0.ɵɵdefineComponent({ type: NoticeComponent, selectors: [["app-notice"]], inputs: { message: "message", kind: "kind" }, decls: 1, vars: 1, consts: [["role", "alert", 3, "class", 4, "ngIf"], ["role", "alert"]], template: function NoticeComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵtemplate(0, NoticeComponent_div_0_Template, 2, 3, "div", 0);
    } if (rf & 2) {
        i0.ɵɵproperty("ngIf", ctx.message);
    } }, directives: [i1.NgIf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(NoticeComponent, [{
        type: Component,
        args: [{
                selector: 'app-notice',
                template: `<div *ngIf="message" [class]="'notice ' + kind" role="alert">{{ message }}</div>`
            }]
    }], null, { message: [{
            type: Input
        }], kind: [{
            type: Input
        }] }); })();
