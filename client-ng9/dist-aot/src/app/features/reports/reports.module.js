import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ReportsComponent } from './reports.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [{ path: '', component: ReportsComponent }];
export class ReportsModule {
}
ReportsModule.ɵmod = i0.ɵɵdefineNgModule({ type: ReportsModule });
ReportsModule.ɵinj = i0.ɵɵdefineInjector({ factory: function ReportsModule_Factory(t) { return new (t || ReportsModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(ReportsModule, { declarations: [ReportsComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(ReportsModule, [{
        type: NgModule,
        args: [{
                declarations: [ReportsComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
