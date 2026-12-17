import { Component, Input } from '@angular/core';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common";
function LoadingComponent_p_0_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p", 1);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r0.text);
} }
export class LoadingComponent {
    constructor() {
        this.active = false;
        this.text = 'Loading...';
    }
}
LoadingComponent.ɵfac = function LoadingComponent_Factory(t) { return new (t || LoadingComponent)(); };
LoadingComponent.ɵcmp = i0.ɵɵdefineComponent({ type: LoadingComponent, selectors: [["app-loading"]], inputs: { active: "active", text: "text" }, decls: 1, vars: 1, consts: [["class", "loading", "aria-live", "polite", 4, "ngIf"], ["aria-live", "polite", 1, "loading"]], template: function LoadingComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵtemplate(0, LoadingComponent_p_0_Template, 2, 1, "p", 0);
    } if (rf & 2) {
        i0.ɵɵproperty("ngIf", ctx.active);
    } }, directives: [i1.NgIf], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(LoadingComponent, [{
        type: Component,
        args: [{
                selector: 'app-loading',
                template: `<p *ngIf="active" class="loading" aria-live="polite">{{ text }}</p>`
            }]
    }], null, { active: [{
            type: Input
        }], text: [{
            type: Input
        }] }); })();
