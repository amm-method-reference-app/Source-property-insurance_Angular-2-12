var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ViewState } from '../../core/view-state';
import { DOC_ENTITIES, MAX_DOC_CHARS, validateDocument } from '../../core/doc-rules';
import { formatTimestamp } from '../../core/dates';
// Document content is always bound as text ({{ }}), never as HTML, so stored markup is shown literally.
var DocumentsComponent = /** @class */ (function () {
    function DocumentsComponent(api) {
        this.api = api;
        this.state = new ViewState();
        this.entities = DOC_ENTITIES;
        this.max = MAX_DOC_CHARS;
        this.entity = 'policy';
        this.entityId = '';
        this.rows = [];
        this.current = null;
        this.listed = false;
        this.title = '';
        this.content = '';
    }
    DocumentsComponent.prototype.stamp = function (v) { return formatTimestamp(v); };
    DocumentsComponent.prototype.id = function () {
        return /^\d+$/.test(String(this.entityId).trim()) ? Number(this.entityId) : null;
    };
    DocumentsComponent.prototype.list = function () {
        var _this = this;
        var id = this.id();
        if (id === null) {
            this.state.fail('Record ID must be a whole number');
            return;
        }
        this.current = null;
        this.state.load(this.api.documents(this.entity, id), function (r) { _this.rows = r; _this.listed = true; });
    };
    DocumentsComponent.prototype.open = function (d) {
        var _this = this;
        this.state.load(this.api.document(d.id), function (full) { return _this.current = full; });
    };
    DocumentsComponent.prototype.add = function () {
        var _this = this;
        var id = this.id();
        var problem = validateDocument(this.title, this.content);
        if (id === null || problem) {
            this.state.fail(problem || 'Record ID must be a whole number');
            return;
        }
        this.state.submit(this.api.addDocument(this.entity, id, this.title.trim(), this.content), 'Document added', function () { _this.title = ''; _this.content = ''; _this.list(); });
    };
    DocumentsComponent = __decorate([
        Component({
            selector: 'app-documents',
            template: "\n  <h2>Documents</h2>\n  <app-state [state]=\"state\"></app-state>\n  <form (ngSubmit)=\"list()\">\n    <label>Attached to <select name=\"entity\" [(ngModel)]=\"entity\">\n      <option *ngFor=\"let e of entities\" [value]=\"e\">{{ e }}</option></select></label>\n    <label>Record ID <input name=\"entityId\" [(ngModel)]=\"entityId\" size=\"8\"></label>\n    <button type=\"submit\" [disabled]=\"state.loading\">List documents</button>\n  </form>\n  <table *ngIf=\"rows.length\">\n    <tr><th>Title</th><th>Added by</th><th>Added</th><th></th></tr>\n    <tr *ngFor=\"let d of rows\"><td>{{ d.title }}</td><td>{{ d.createdBy }}</td><td>{{ stamp(d.createdAt) }}</td>\n      <td><button type=\"button\" (click)=\"open(d)\">View</button></td></tr>\n  </table>\n  <p *ngIf=\"listed && !rows.length\">No documents for this record.</p>\n  <section *ngIf=\"current\">\n    <h3>{{ current.title }}</h3>\n    <pre>{{ current.content }}</pre>\n    <button type=\"button\" (click)=\"current = null\">Close</button>\n  </section>\n  <section *ngIf=\"listed\">\n    <h3>Add document</h3>\n    <label>Title <input name=\"title\" [(ngModel)]=\"title\"></label>\n    <label>Content <textarea name=\"content\" [(ngModel)]=\"content\" rows=\"5\" cols=\"60\"></textarea></label>\n    <small>{{ content.length }} / {{ max }} characters</small>\n    <button type=\"button\" (click)=\"add()\" [disabled]=\"state.busy\">Add</button>\n  </section>"
        }),
        __metadata("design:paramtypes", [ApiService])
    ], DocumentsComponent);
    return DocumentsComponent;
}());
export { DocumentsComponent };
