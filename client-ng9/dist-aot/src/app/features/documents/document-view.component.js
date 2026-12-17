import { Component } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { parseId } from '../../core/helpers';
import * as i0 from "@angular/core";
import * as i1 from "@angular/router";
import * as i2 from "../../core/api.service";
import * as i3 from "../../shared/loading.component";
import * as i4 from "@angular/common";
import * as i5 from "../../shared/notice.component";
const _c0 = function (a1, a2) { return ["/documents", a1, a2]; };
function DocumentViewComponent_article_1_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article");
    i0.ɵɵelementStart(1, "h2");
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "p");
    i0.ɵɵelementStart(4, "a", 3);
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "pre", 4);
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd();
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r0.doc.title);
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("routerLink", i0.ɵɵpureFunction2(5, _c0, ctx_r0.doc.entity, ctx_r0.doc.entityId));
    i0.ɵɵadvance(1);
    i0.ɵɵtextInterpolate2("Back to ", ctx_r0.doc.entity, " ", ctx_r0.doc.entityId, "");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(ctx_r0.doc.content);
} }
// Content is rendered with interpolation inside <pre>, never [innerHTML], so stored text cannot inject markup.
export class DocumentViewComponent {
    constructor(route, api) {
        this.route = route;
        this.api = api;
        this.state = new ActionState();
        this.doc = null;
    }
    ngOnInit() {
        const id = parseId(this.route.snapshot.paramMap.get('id'));
        if (id === null) {
            this.state.show('Unknown document', 'error');
            return;
        }
        this.state.load(this.api.document(id), d => this.doc = d);
    }
}
DocumentViewComponent.ɵfac = function DocumentViewComponent_Factory(t) { return new (t || DocumentViewComponent)(i0.ɵɵdirectiveInject(i1.ActivatedRoute), i0.ɵɵdirectiveInject(i2.ApiService)); };
DocumentViewComponent.ɵcmp = i0.ɵɵdefineComponent({ type: DocumentViewComponent, selectors: [["app-document-view"]], decls: 3, vars: 4, consts: [[3, "active"], [4, "ngIf"], [3, "message", "kind"], [3, "routerLink"], [1, "doc"]], template: function DocumentViewComponent_Template(rf, ctx) { if (rf & 1) {
        i0.ɵɵelement(0, "app-loading", 0);
        i0.ɵɵtemplate(1, DocumentViewComponent_article_1_Template, 8, 8, "article", 1);
        i0.ɵɵelement(2, "app-notice", 2);
    } if (rf & 2) {
        i0.ɵɵproperty("active", ctx.state.loading);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("ngIf", ctx.doc);
        i0.ɵɵadvance(1);
        i0.ɵɵproperty("message", ctx.state.message)("kind", ctx.state.kind);
    } }, directives: [i3.LoadingComponent, i4.NgIf, i5.NoticeComponent, i1.RouterLinkWithHref], encapsulation: 2 });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(DocumentViewComponent, [{
        type: Component,
        args: [{
                selector: 'app-document-view',
                template: `
  <app-loading [active]="state.loading"></app-loading>
  <article *ngIf="doc">
    <h2>{{ doc.title }}</h2>
    <p><a [routerLink]="['/documents', doc.entity, doc.entityId]">Back to {{ doc.entity }} {{ doc.entityId }}</a></p>
    <pre class="doc">{{ doc.content }}</pre>
  </article>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
            }]
    }], function () { return [{ type: i1.ActivatedRoute }, { type: i2.ApiService }]; }, null); })();
