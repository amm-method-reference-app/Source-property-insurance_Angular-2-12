import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NoticeComponent } from './notice.component';
import { LoadingComponent } from './loading.component';
import { CentsPipe } from './money.pipe';
import * as i0 from "@angular/core";
export class SharedModule {
}
SharedModule.ɵmod = i0.ɵɵdefineNgModule({ type: SharedModule });
SharedModule.ɵinj = i0.ɵɵdefineInjector({ factory: function SharedModule_Factory(t) { return new (t || SharedModule)(); }, imports: [[CommonModule],
        CommonModule, FormsModule, ReactiveFormsModule, RouterModule] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(SharedModule, { declarations: [NoticeComponent, LoadingComponent, CentsPipe], imports: [CommonModule], exports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, NoticeComponent, LoadingComponent, CentsPipe] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(SharedModule, [{
        type: NgModule,
        args: [{
                declarations: [NoticeComponent, LoadingComponent, CentsPipe],
                imports: [CommonModule],
                exports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, NoticeComponent, LoadingComponent, CentsPipe]
            }]
    }], null, null); })();
