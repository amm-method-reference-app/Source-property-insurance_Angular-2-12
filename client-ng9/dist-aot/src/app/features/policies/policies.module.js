import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PoliciesComponent } from './policies.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [{ path: '', component: PoliciesComponent }];
export class PoliciesModule {
}
PoliciesModule.ɵmod = i0.ɵɵdefineNgModule({ type: PoliciesModule });
PoliciesModule.ɵinj = i0.ɵɵdefineInjector({ factory: function PoliciesModule_Factory(t) { return new (t || PoliciesModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(PoliciesModule, { declarations: [PoliciesComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(PoliciesModule, [{
        type: NgModule,
        args: [{
                declarations: [PoliciesComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
