import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { documentProblem, isDocEntity, parseId, DOC_CONTENT_MAX, DOC_TITLE_MAX } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
import * as i2 from "../../core/api.service";
import * as i3 from "../../core/session.service";
import * as i4 from "../../shared/loading.component";
import * as i5 from "@angular/common";
import * as i6 from "../../shared/notice.component";
import * as i7 from "@angular/forms";
function DocumentsComponent_p_3_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "No documents yet.");
    i0.ɵɵelementEnd();
} }
const _c0 = function (a1) { return ["/documents/view", a1]; };
function DocumentsComponent_table_4_tr_8_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "tr");
    i0.ɵɵelementStart(1, "td");
    i0.ɵɵelementStart(2, "a", 5);
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "td");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "td");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const d_r4 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction1(4, _c0, d_r4.id));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(d_r4.title);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(d_r4.createdBy);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(d_r4.createdAt);
} }
function DocumentsComponent_table_4_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "table");
    i0.ɵɵelementStart(1, "tr");
    i0.ɵɵelementStart(2, "th");
    i0.ɵɵtext(3, "Title");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "th");
    i0.ɵɵtext(5, "By");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "Created");
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(8, DocumentsComponent_table_4_tr_8_Template, 8, 6, "tr", 4);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r1 = i0.ɵɵnextContext();
    i0.ɵɵadvance(8);
    i0.ɵɵproperty("ngForOf", ctx_r1.rows);
} }
function DocumentsComponent_form_5_small_13_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "small");
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r5 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate(ctx_r5.problem);
} }
function DocumentsComponent_form_5_Template(rf, ctx) { if (rf & 1) {
    const _r7 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "form", 6);
    i0.ɵɵlistener("ngSubmit", function DocumentsComponent_form_5_Template_form_ngSubmit_0_listener() { i0.ɵɵrestoreView(_r7); const ctx_r6 = i0.ɵɵnextContext(); return ctx_r6.add(); });
    i0.ɵɵelementStart(1, "h3");
    i0.ɵɵtext(2, "Add a note");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "label");
    i0.ɵɵtext(4, "Title ");
    i0.ɵɵelementStart(5, "input", 7);
    i0.ɵɵlistener("ngModelChange", function DocumentsComponent_form_5_Template_input_ngModelChange_5_listener($event) { i0.ɵɵrestoreView(_r7); const ctx_r8 = i0.ɵɵnextContext(); return ctx_r8.title = $event; });
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "label");
    i0.ɵɵtext(7, "Text ");
    i0.ɵɵelementStart(8, "textarea", 8);
    i0.ɵɵlistener("ngModelChange", function DocumentsComponent_form_5_Template_textarea_ngModelChange_8_listener($event) { i0.ɵɵrestoreView(_r7); const ctx_r9 = i0.ɵɵnextContext(); return ctx_r9.content = $event; });
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "small");
    i0.ɵɵtext(10);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(11, "button", 9);
    i0.ɵɵtext(12, "Save document");
    i0.ɵɵelementEnd();
    i0.ɵɵtemplate(13, DocumentsComponent_form_5_small_13_Template, 2, 1, "small", 1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r2 = i0.ɵɵnextContext();
    i0.ɵɵadvance(5);
    i0.ɵɵproperty("ngModel", ctx_r2.title);
    i0.ɵɵattribute("maxlength", ctx_r2.titleMax);
    i0.ɵɵadvance(3);
    i0.ɵɵproperty("ngModel", ctx_r2.content);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate2("", ctx_r2.content.length, " / ", ctx_r2.contentMax, "");
    i0.ɵɵadvance(1);
    i0.ɵɵproperty("disabled", !!ctx_r2.problem || ctx_r2.state.busy);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("ngIf", ctx_r2.problem && (ctx_r2.title || ctx_r2.content));
} }
export class DocumentsComponent {
    constructor(route, api, session) {
        this.route = route;
        this.api = api;
        this.session = session;
        this.state = new ActionState();
        this.rows = [];
        this.entity = 'customer';
        this.entityId = 0;
        this.title = '';
        this.content = '';
        this.titleMax = DOC_TITLE_MAX;
        this.contentMax = DOC_CONTENT_MAX;
    }
    get canWrite() { return !this.session.can('viewer'); }
    get problem() { return documentProblem(this.title, this.content); }
    ngOnInit() {
        this.route.paramMap.subscribe(p => {
            const entity = p.get('entity') || '';
            const id = parseId(p.get('entityId'));
            if (!isDocEntity(entity) || id === null) {
                this.state.show('Unknown record', 'error');
                return;
            }
            this.entity = entity;
            this.entityId = id;
            this.load();
        });
    }
    load() { this.state.load(this.api.documents(this.entity, this.entityId), r => this.rows = r); }
    add() {
        if (this.problem) {
            return;
        }
        this.state.run(this.api.addDocument(this.entity, this.entityId, this.title.trim(), this.content), 'Document saved', () => { this.title = ''; this.content = ''; this.load(); });
    }
}
DocumentsComponent.ɵfac = function DocumentsComponent_Factory(t) { return new (t || DocumentsComponent)(i0.ɵɵdirectiveInject(i1.ActivatedRoute), i0.ɵɵdirectiveInject(i2.ApiService), i0.ɵɵdirectiveInject(i3.SessionService)); };
DocumentsComponent.ɵcmp = i0.ɵɵdefineComponent({ type: DocumentsComponent, selectors: [["app-documents"]], decls: 7, vars: 8, consts: [[3, "active"], [4, "ngIf"], [3, "ngSubmit", 4, "ngIf"], [3, "message", "kind"], [4, "ngFor", "ngForOf"], [3, "routerLink"], [3, "ngSubmit"], ["name", "title", 3, "ngModel", "ngModelChange"], ["name", "content", "rows", "6", "cols", "60", 3, "ngModel", "ngModelChange"], [3, "disabled"]], template: function DocumentsComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelementStart(0, "h2");
        i0.ɵɵtext(1);
        i0.ɵɵelementEnd();
        i0.ɵɵelement(2, "app-loading", 0);
        i0.ɵɵtemplate(3, DocumentsComponent_p_3_Template, 2, 0, "p", 1);
        i0.ɵɵtemplate(4, DocumentsComponent_table_4_Template, 9, 1, "table", 1);
        i0.ɵɵtemplate(5, DocumentsComponent_form_5_Template, 14, 7, "form", 2);
        i0.ɵɵelement(6, "app-notice", 3);
    } if (rf & 2) {
        i0.ɵɵadvance(1);
        i0.ɵɵtextInterpolate2("Documents for ", ctx.entity, " ", ctx.entityId, "");
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", !ctx.rows.length && !ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.rows.length);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.canWrite);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i4.LoadingComponent, i5.NgIf, i6.NoticeComponent, i5.NgForOf, i1.RouterLinkWithHref, i7.ɵangular_packages_forms_forms_y, i7.NgControlStatusGroup, i7.NgForm, i7.DefaultValueAccessor, i7.NgControlStatus, i7.NgModel, i7.MaxLengthValidator], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(DocumentsComponent, [{
        type: Component,
        args: [{
                selector: 'app-documents',
                template: `
  <h2>Documents for {{ entity }} {{ entityId }}</h2>
  <app-loading [active]="state.loading"></app-loading>
  <p *ngIf="!rows.length && !state.loading">No documents yet.</p>
  <table *ngIf="rows.length"><tr><th>Title</th><th>By</th><th>Created</th></tr>
    <tr *ngFor="let d of rows"><td><a [routerLink]="['/documents/view', d.id]">{{ d.title }}</a></td><td>{{ d.createdBy }}</td><td>{{ d.createdAt }}</td></tr></table>
  <form *ngIf="canWrite" (ngSubmit)="add()">
    <h3>Add a note</h3>
    <label>Title <input name="title" [(ngModel)]="title" [attr.maxlength]="titleMax"></label>
    <label>Text <textarea name="content" [(ngModel)]="content" rows="6" cols="60"></textarea></label>
    <small>{{ content.length }} / {{ contentMax }}</small>
    <button [disabled]="!!problem || state.busy">Save document</button> <small *ngIf="problem && (title || content)">{{ problem }}</small>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ActivatedRoute }, { type: i2.ApiService }, { type: i3.SessionService }]; }, null); })();
