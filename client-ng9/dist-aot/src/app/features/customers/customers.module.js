import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomersComponent } from './customers.component';
import { CustomerFormComponent } from './customer-form.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: '', component: CustomersComponent },
    { path: 'new', component: CustomerFormComponent }
];
export class CustomersModule {
}
CustomersModule.ɵmod = i0.ɵɵdefineNgModule({ type: CustomersModule });
CustomersModule.ɵinj = i0.ɵɵdefineInjector({ factory: function CustomersModule_Factory(t) { return new (t || CustomersModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(CustomersModule, { declarations: [CustomersComponent, CustomerFormComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(CustomersModule, [{
        type: NgModule,
        args: [{
                declarations: [CustomersComponent, CustomerFormComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
