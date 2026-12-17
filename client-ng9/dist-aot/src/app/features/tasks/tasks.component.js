import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { classifyDue, countByDue, todayIso } from '../../core/helpers';
import { dateValidator } from '../../core/validators';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "../../core/api.service";
import * as i3 from "../../core/session.service";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/loading.component";
import * as i6 from "../../shared/notice.component";
import * as i7 from "@angular/router";
function TasksComponent_form_2_Template(rf, ctx) { if (rf & 1) {
    const _r4 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "form", 6);
    i0.ɵɵlistener("ngSubmit", function TasksComponent_form_2_Template_form_ngSubmit_0_listener() { i0.ɵɵrestoreView(_r4); const ctx_r3 = i0.ɵɵnextContext(); return ctx_r3.create(); });
    i0.ɵɵelementStart(1, "label");
    i0.ɵɵtext(2, "Title ");
    i0.ɵɵelement(3, "input", 7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "label");
    i0.ɵɵtext(5, "Assignee ");
    i0.ɵɵelement(6, "input", 8);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "label");
    i0.ɵɵtext(8, "Due ");
    i0.ɵɵelement(9, "input", 9);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "label");
    i0.ɵɵtext(11, "Related ");
    i0.ɵɵelementStart(12, "select", 10);
    i0.ɵɵelementStart(13, "option", 11);
    i0.ɵɵtext(14, "None");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(15, "option");
    i0.ɵɵtext(16, "customer");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(17, "option");
    i0.ɵɵtext(18, "policy");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(19, "option");
    i0.ɵɵtext(20, "claim");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(21, "label");
    i0.ɵɵtext(22, "Record ID ");
    i0.ɵɵelement(23, "input", 12);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(24, "button", 13);
    i0.ɵɵtext(25, "Add task");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵproperty("formGroup", ctx_r0.form);
    i0.ɵɵadvance(24);
    i0.ɵɵproperty("disabled", ctx_r0.form.invalid || ctx_r0.state.busy);
} }
function TasksComponent_p_9_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No tasks.");
    i0.ɵɵelementEnd();
} }
function TasksComponent_table_10_tr_13_a_10_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "a", 17);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const t_r6 = i0.ɵɵnextContext().$implicit;
    const ctx_r7 = i0.ɵɵnextContext(2);
    i0.ɵɵproperty("routerLink", ctx_r7.link(t_r6));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate2("", t_r6.entity, " ", t_r6.entityId, "");
} }
function TasksComponent_table_10_tr_13_button_12_Template(rf, ctx) { if (rf & 1) {
    const _r12 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 18);
    i0.ɵɵlistener("click", function TasksComponent_table_10_tr_13_button_12_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r12); const t_r6 = i0.ɵɵnextContext().$implicit; const ctx_r10 = i0.ɵɵnextContext(2); return ctx_r10.complete(t_r6); });
    i0.ɵɵtext(1, "Complete");
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r8 = i0.ɵɵnextContext(3);
    i0.ɵɵproperty("disabled", ctx_r8.state.busy);
} }
function TasksComponent_table_10_tr_13_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "td");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(5, "td");
    i0.ɵɵtext(6);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(7, "td");
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "td");
    i0.ɵɵtemplate(10, TasksComponent_table_10_tr_13_a_10_Template, 2, 3, "a", 15);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(11, "td");
    i0.ɵɵtemplate(12, TasksComponent_table_10_tr_13_button_12_Template, 2, 1, "button", 16);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const t_r6 = ctx.$implicit;
    const ctx_r5 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(t_r6.title);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(t_r6.assignee);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(t_r6.dueDate);
    i0.ɵɵadvance(1);
    i0.ɵɵclassMap("due-" + ctx_r5.due(t_r6));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r5.due(t_r6));
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("ngIf", t_r6.entity);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("ngIf", t_r6.status === "open" && ctx_r5.canWrite);
} }
function TasksComponent_table_10_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "Title");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "Assignee");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Due");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "State");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(10, "th");
    i0.ɵɵtext(11, "Related");
    i0.ɵɵelementEnd();
    i0.ɵɵelement(12, "th");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(13, TasksComponent_table_10_tr_13_Template, 13, 8, "tr", 14);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r2 = i0.ɵɵnextContext();
    i0.ɵɵadvance(13);
    i0.ɵɵproperty("ngForOf", ctx_r2.rows);
} }
export class TasksComponent {
    constructor(fb, api, session) {
        this.api = api;
        this.session = session;
        this.state = new ActionState();
        this.rows = [];
        this.mine = false;
        this.today = todayIso();
        this.form = fb.group({
            title: ['', [Validators.required, Validators.maxLength(120)]],
            assignee: [''],
            dueDate: ['', dateValidator],
            entity: [''],
            entityId: ['', Validators.pattern(/^\d*$/)]
        });
    }
    get canWrite() { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); }
    get counts() { return countByDue(this.rows, this.today); }
    due(t) { return classifyDue(t, this.today); }
    link(t) {
        const base = t.entity === 'customer' ? '/customer' : t.entity === 'policy' ? '/policy' : '/claims';
        return t.entity === 'claim' ? [base] : [base, String(t.entityId)];
    }
    ngOnInit() { this.load(); }
    load() { this.state.load(this.api.tasks(this.mine), r => this.rows = r); }
    create() {
        const v = this.form.value;
        this.state.run(this.api.createTask({ title: v.title, assignee: v.assignee, dueDate: v.dueDate, entity: v.entity || undefined, entityId: v.entityId || undefined }), 'Task added', () => { this.form.reset({ entity: '' }); this.load(); });
    }
    complete(t) { this.state.run(this.api.completeTask(t.id), 'Task completed', () => this.load()); }
}
TasksComponent.ɵfac = function TasksComponent_Factory(t) { return new (t || TasksComponent)(i0.ɵɵdirectiveInject(i1.FormBuilder), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.SessionService)); };
TasksComponent.ɵcmp = i0.ɵɵdefineComponent({ type: TasksComponent, selectors: [["app-tasks"]], decls: 12, vars: 12, consts: [[3, "formGroup", "ngSubmit", 4, "ngIf"], ["type", "checkbox", 3, "ngModel", "ngModelChange", "change"], [3, "active"], [1, "counts"], [4, "ngIf"], [3, "message", "kind"], [3, "formGroup", "ngSubmit"], ["formControlName", "title", "maxlength", "120"], ["formControlName", "assignee", "placeholder", "username (blank = me)"], ["formControlName", "dueDate", "placeholder", "YYYY-MM-DD"], ["formControlName", "entity"], ["value", ""], ["formControlName", "entityId", "size", "6"], [3, "disabled"], [4, "ngFor", "ngForOf"], [3, "routerLink", 4, "ngIf"], [3, "disabled", "click", 4, "ngIf"], [3, "routerLink"], [3, "disabled", "click"]], template: function TasksComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1, "Tasks");
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(2, TasksComponent_form_2_Template, 26, 2, "form", 0);
        i0.ɵɵelementStart(3, "label");
        i0.ɵɵelementStart(4, "input", 1);
        i0.ɵɵlistener("ngModelChange", function TasksComponent_Template_input_ngModelChange_4_listener($event) { return ctx.mine = $event; })("change", function TasksComponent_Template_input_change_4_listener() { return ctx.load(); });
        i0.ɵɵelementEnd();
        i0.ɵɵtext(5, " Only my tasks");
        i0.ɵɵelementEnd();
        i0.ɵɵelement(6, "app-loading", 2);
        i0.ɵɵelementStart(7, "p", 3);
        i0.ɵɵtext(8);
        i0.ɵɵelementEnd();
        i0.ɵɵtemplate(9, TasksComponent_p_9_Template, 2, 0, "p", 4);
        i0.ɵɵtemplate(10, TasksComponent_table_10_Template, 14, 1, "table", 4);
        i0.ɵɵelement(11, "app-notice", 5);
    } if (rf & 2) {
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngIf", ctx.canWrite);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("ngModel", ctx.mine);
        i0.ɵɵadvance(2);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(2);
        i0.ɵɵtextInterpolate5("Overdue ", ctx.counts.overdue, " | Today ", ctx.counts.today, " | Soon ", ctx.counts.soon, " | Later ", ctx.counts.later, " | Done ", ctx.counts.done, "");
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", !ctx.rows.length && !ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i4.NgIf, i1.CheckboxControlValueAccessor, i1.NgControlStatus, i1.NgModel, i5.LoadingComponent, i6.NoticeComponent, i1.ɵangular_packages_forms_forms_y, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.DefaultValueAccessor, i1.FormControlName, i1.MaxLengthValidator, i1.SelectControlValueAccessor, i1.NgSelectOption, i1.ɵangular_packages_forms_forms_x, i4.NgForOf, i7.RouterLinkWithHref], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(TasksComponent, [{
        type: Component,
        args: [{
                selector: 'app-tasks',
                template: `
  <h2>Tasks</h2>
  <form [formGroup]="form" (ngSubmit)="create()" *ngIf="canWrite">
    <label>Title <input formControlName="title" maxlength="120"></label>
    <label>Assignee <input formControlName="assignee" placeholder="username (blank = me)"></label>
    <label>Due <input formControlName="dueDate" placeholder="YYYY-MM-DD"></label>
    <label>Related <select formControlName="entity"><option value="">None</option><option>customer</option><option>policy</option><option>claim</option></select></label>
    <label>Record ID <input formControlName="entityId" size="6"></label>
    <button [disabled]="form.invalid || state.busy">Add task</button>
  </form>
  <label><input type="checkbox" [(ngModel)]="mine" (change)="load()"> Only my tasks</label>
  <app-loading [active]="state.loading"></app-loading>
  <p class="counts">Overdue {{ counts.overdue }} | Today {{ counts.today }} | Soon {{ counts.soon }} | Later {{ counts.later }} | Done {{ counts.done }}</p>
  <p *ngIf="!rows.length && !state.loading">No tasks.</p>
  <table *ngIf="rows.length"><tr><th>Title</th><th>Assignee</th><th>Due</th><th>State</th><th>Related</th><th></th></tr>
    <tr *ngFor="let t of rows"><td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate }}</td><td [class]="'due-' + due(t)">{{ due(t) }}</td>
      <td><a *ngIf="t.entity" [routerLink]="link(t)">{{ t.entity }} {{ t.entityId }}</a></td>
      <td><button *ngIf="t.status === 'open' && canWrite" (click)="complete(t)" [disabled]="state.busy">Complete</button></td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.FormBuilder }, { type: i2.ApiService }, { type: i3.SessionService }]; }, null); })();
