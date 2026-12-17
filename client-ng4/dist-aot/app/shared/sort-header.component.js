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
// A table header cell that toggles sorting for its column.
var SortHeaderComponent = (function () {
    function SortHeaderComponent() {
        this.key = '';
        this.label = '';
        this.active = '';
        this.dir = 'asc';
        this.sort = new EventEmitter();
    }
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], SortHeaderComponent.prototype, "key", void 0);
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], SortHeaderComponent.prototype, "label", void 0);
    __decorate([
        Input(),
        __metadata("design:type", Object)
    ], SortHeaderComponent.prototype, "active", void 0);
    __decorate([
        Input(),
        __metadata("design:type", String)
    ], SortHeaderComponent.prototype, "dir", void 0);
    __decorate([
        Output(),
        __metadata("design:type", Object)
    ], SortHeaderComponent.prototype, "sort", void 0);
    SortHeaderComponent = __decorate([
        Component({
            selector: 'th[app-sort]',
            template: "<a href=\"#\" (click)=\"$event.preventDefault(); sort.emit(key)\">{{ label }}<span *ngIf=\"active === key\">{{ dir === 'asc' ? ' \u25B2' : ' \u25BC' }}</span></a>"
        })
    ], SortHeaderComponent);
    return SortHeaderComponent;
}());
export { SortHeaderComponent };
