var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { pageCount } from '../core/helpers';
var PagerComponent = (function () {
    function PagerComponent() {
        this.page = 0;
        this.total = 0;
        this.size = 20;
        this.pageChange = new EventEmitter();
    }
    Object.defineProperty(PagerComponent.prototype, "pages", {
        get: function () { return pageCount(this.total, this.size); },
        enumerable: true,
        configurable: true
    });
    PagerComponent.prototype.go = function (p) { if (p >= 0 && p < this.pages) {
        this.pageChange.emit(p);
    } };
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], PagerComponent.prototype, "page", void 0);
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], PagerComponent.prototype, "total", void 0);
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], PagerComponent.prototype, "size", void 0);
    __decorate([
        Output(),
        __metadata("design:type", Object)
    ], PagerComponent.prototype, "pageChange", void 0);
    PagerComponent = __decorate([
        Component({
            selector: 'app-pager',
            template: "\n  <div class=\"pager\" *ngIf=\"pages > 1\">\n    <button type=\"button\" (click)=\"go(page - 1)\" [disabled]=\"page === 0\">Previous</button>\n    <span>Page {{ page + 1 }} of {{ pages }}</span>\n    <button type=\"button\" (click)=\"go(page + 1)\" [disabled]=\"page >= pages - 1\">Next</button>\n  </div>"
        })
    ], PagerComponent);
    return PagerComponent;
}());
export { PagerComponent };
