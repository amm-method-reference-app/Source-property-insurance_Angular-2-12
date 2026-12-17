import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { DocumentsComponent } from './documents.component';
import { DocumentViewComponent } from './document-view.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: ':entity/:entityId', component: DocumentsComponent },
    { path: 'view/:id', component: DocumentViewComponent }
];
export class DocumentsModule {
}
DocumentsModule.ɵmod = i0.ɵɵdefineNgModule({ type: DocumentsModule });
DocumentsModule.ɵinj = i0.ɵɵdefineInjector({ factory: function DocumentsModule_Factory(t) { return new (t || DocumentsModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(DocumentsModule, { declarations: [DocumentsComponent, DocumentViewComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(DocumentsModule, [{
        type: NgModule,
        args: [{
                declarations: [DocumentsComponent, DocumentViewComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
