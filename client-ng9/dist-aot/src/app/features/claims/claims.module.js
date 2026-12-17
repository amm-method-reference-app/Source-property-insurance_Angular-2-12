import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ClaimsComponent } from './claims.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [{ path: '', component: ClaimsComponent }];
export class ClaimsModule {
}
ClaimsModule.ɵmod = i0.ɵɵdefineNgModule({ type: ClaimsModule });
ClaimsModule.ɵinj = i0.ɵɵdefineInjector({ factory: function ClaimsModule_Factory(t) { return new (t || ClaimsModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(ClaimsModule, { declarations: [ClaimsComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(ClaimsModule, [{
        type: NgModule,
        args: [{
                declarations: [ClaimsComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
