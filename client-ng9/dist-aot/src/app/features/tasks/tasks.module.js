import { NgModule } from '@angular/core';
import { RouterModule } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TasksComponent } from './tasks.component';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
const routes = [
    { path: '', component: TasksComponent }
];
export class TasksModule {
}
TasksModule.ɵmod = i0.ɵɵdefineNgModule({ type: TasksModule });
TasksModule.ɵinj = i0.ɵɵdefineInjector({ factory: function TasksModule_Factory(t) { return new (t || TasksModule)(); }, imports: [[SharedModule, RouterModule.forChild(routes)]] });
(function () { (typeof ngJitMode === "undefined" || ngJitMode) && i0.ɵɵsetNgModuleScope(TasksModule, { declarations: [TasksComponent], imports: [SharedModule, i1.RouterModule] }); })();
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(TasksModule, [{
        type: NgModule,
        args: [{
                declarations: [TasksComponent],
                imports: [SharedModule, RouterModule.forChild(routes)]
            }]
    }], null, null); })();
