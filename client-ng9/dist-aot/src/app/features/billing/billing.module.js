import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { BillingComponent } from './billing.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: '', component: BillingComponent }
];
export class BillingModule {
}
BillingModule.ɵmod = i0.ɵɵdefineNgModule({ type: BillingModule });
BillingModule.ɵinj = i0.ɵɵdefineInjector({ factory: function BillingModule_Factory(t) { return new (t || BillingModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(BillingModule, { declarations: [BillingComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(BillingModule, [{
        type: NgModule,
        args: [{
                declarations: [BillingComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
