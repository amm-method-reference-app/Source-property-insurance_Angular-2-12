var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component, Input } from '@angular/core';
import { ApiService } from '../core/api.service';
import { SessionService } from '../core/session.service';
import { BusyTracker } from './busy';
import { safeText } from '../core/helpers';
// Documents attached to one customer, policy or claim. Content is shown with text interpolation only.
var DocumentListComponent = (function () {
    function DocumentListComponent(api, session) {
        this.api = api;
        this.session = session;
        this.entity = '';
        this.entityId = 0;
        this.rows = [];
        this.opened = null;
        this.title = '';
        this.content = '';
        this.state = new BusyTracker();
    }
    Object.defineProperty(DocumentListComponent.prototype, "canAdd", {
        get: function () { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(DocumentListComponent.prototype, "text", {
        get: function () { return this.opened ? safeText(this.opened.content) : ''; },
        enumerable: true,
        configurable: true
    });
    DocumentListComponent.prototype.ngOnChanges = function () { if (this.entity && this.entityId) {
        this.load();
    } };
    DocumentListComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.documents(_this.entity, _this.entityId); }, function (r) { _this.rows = r; });
    };
    DocumentListComponent.prototype.open = function (id) {
        var _this = this;
        this.state.run(function () { return _this.api.document(id); }, function (d) { _this.opened = d; });
    };
    DocumentListComponent.prototype.add = function () {
        var _this = this;
        this.state.run(function () { return _this.api.addDocument(_this.entity, _this.entityId, _this.title.trim(), _this.content); }, function () { _this.title = ''; _this.content = ''; _this.opened = null; _this.reload(); }, function () { return 'Document added'; });
    };
    DocumentListComponent.prototype.reload = function () {
        var _this = this;
        this.api.documents(this.entity, this.entityId).subscribe(function (r) { _this.rows = r; }, function (e) { return _this.state.fail(e.message); });
    };
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], DocumentListComponent.prototype, "entity", void 0);
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], DocumentListComponent.prototype, "entityId", void 0);
    DocumentListComponent = __decorate([
        Component({
            selector: 'app-document-list',
            template: "\n  <h3>Documents</h3>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p *ngIf=\"!rows.length && !state.busy\">No documents.</p>\n  <ul><li *ngFor=\"let d of rows\">\n    <a href=\"#\" (click)=\"open(d.id); $event.preventDefault()\">{{ d.title }}</a>\n    <small>by {{ d.createdBy }}, {{ d.createdAt | dateTime }}</small></li></ul>\n  <div *ngIf=\"opened\" class=\"doc\">\n    <h4>{{ opened.title }}</h4>\n    <pre>{{ text }}</pre>\n    <button type=\"button\" (click)=\"opened = null\">Close</button>\n  </div>\n  <form (ngSubmit)=\"add()\" *ngIf=\"canAdd\">\n    <input name=\"docTitle\" [(ngModel)]=\"title\" placeholder=\"Title\" maxlength=\"120\">\n    <textarea name=\"docBody\" [(ngModel)]=\"content\" rows=\"3\" placeholder=\"Note text\"></textarea>\n    <button [disabled]=\"state.busy || !title.trim() || !content.trim()\">Add document</button>\n  </form>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], DocumentListComponent);
    return DocumentListComponent;
}());
export { DocumentListComponent };
