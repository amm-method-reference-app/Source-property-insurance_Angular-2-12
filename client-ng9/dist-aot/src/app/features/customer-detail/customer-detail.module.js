import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomerDetailComponent } from './customer-detail.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: ':id', component: CustomerDetailComponent }
];
export class CustomerDetailModule {
}
CustomerDetailModule.ɵmod = i0.ɵɵdefineNgModule({ type: CustomerDetailModule });
CustomerDetailModule.ɵinj = i0.ɵɵdefineInjector({ factory: function CustomerDetailModule_Factory(t) { return new (t || CustomerDetailModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(CustomerDetailModule, { declarations: [CustomerDetailComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CustomerDetailModule, [{
        type: NgModule,
        args: [{
                declarations: [CustomerDetailComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
