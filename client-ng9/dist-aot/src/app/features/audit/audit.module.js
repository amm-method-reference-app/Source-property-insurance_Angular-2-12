import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { AuditComponent } from './audit.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [{ path: '', component: AuditComponent }];
export class AuditModule {
}
AuditModule.ɵmod = i0.ɵɵdefineNgModule({ type: AuditModule });
AuditModule.ɵinj = i0.ɵɵdefineInjector({ factory: function AuditModule_Factory(t) { return new (t || AuditModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(AuditModule, { declarations: [AuditComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(AuditModule, [{
        type: NgModule,
        args: [{
                declarations: [AuditComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
