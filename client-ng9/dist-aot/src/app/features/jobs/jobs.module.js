import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { JobsComponent } from './jobs.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: '', component: JobsComponent }
];
export class JobsModule {
}
JobsModule.ɵmod = i0.ɵɵdefineNgModule({ type: JobsModule });
JobsModule.ɵinj = i0.ɵɵdefineInjector({ factory: function JobsModule_Factory(t) { return new (t || JobsModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(JobsModule, { declarations: [JobsComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(JobsModule, [{
        type: NgModule,
        args: [{
                declarations: [JobsComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
