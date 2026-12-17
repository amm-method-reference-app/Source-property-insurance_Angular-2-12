var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Component } from '@angular/core';
// Lookup page: pick an entity type and id, then manage its documents.
var DocumentsComponent = (function () {
    function DocumentsComponent() {
        this.entity = 'customer';
        this.idText = '';
        this.shownEntity = '';
        this.shownId = 0;
    }
    Object.defineProperty(DocumentsComponent.prototype, "valid", {
        get: function () { return /^[1-9]\d*$/.test(this.idText); },
        enumerable: true,
        configurable: true
    });
    DocumentsComponent.prototype.show = function () {
        var _this = this;
        this.shownId = 0;
        // Re-assign on the next turn so the child reloads even for the same id.
        setTimeout(function () { _this.shownEntity = _this.entity; _this.shownId = Number(_this.idText); });
    };
    DocumentsComponent = __decorate([
        Component({
            selector: 'app-documents',
            template: "\n  <h2>Documents</h2>\n  <form (ngSubmit)=\"show()\">\n    <label>Attached to\n      <select name=\"entity\" [(ngModel)]=\"entity\"><option value=\"customer\">Customer</option><option value=\"policy\">Policy</option><option value=\"claim\">Claim</option></select></label>\n    <label>ID <input name=\"id\" [(ngModel)]=\"idText\" size=\"6\"></label>\n    <button [disabled]=\"!valid\">Show documents</button>\n  </form>\n  <app-document-list *ngIf=\"shownId\" [entity]=\"shownEntity\" [entityId]=\"shownId\"></app-document-list>"
        })
    ], DocumentsComponent);
    return DocumentsComponent;
}());
export { DocumentsComponent };
