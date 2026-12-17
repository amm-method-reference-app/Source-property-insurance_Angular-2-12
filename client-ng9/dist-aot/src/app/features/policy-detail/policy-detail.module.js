import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PolicyDetailComponent } from './policy-detail.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: ':id', component: PolicyDetailComponent }
];
export class PolicyDetailModule {
}
PolicyDetailModule.ɵmod = i0.ɵɵdefineNgModule({ type: PolicyDetailModule });
PolicyDetailModule.ɵinj = i0.ɵɵdefineInjector({ factory: function PolicyDetailModule_Factory(t) { return new (t || PolicyDetailModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(PolicyDetailModule, { declarations: [PolicyDetailComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(PolicyDetailModule, [{
        type: NgModule,
        args: [{
                declarations: [PolicyDetailComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
