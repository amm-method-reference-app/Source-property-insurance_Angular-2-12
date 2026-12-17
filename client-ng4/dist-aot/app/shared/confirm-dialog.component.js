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
import { ConfirmService } from './confirm.service';
import { IdleService } from '../core/idle.service';
// Hosts the confirmation dialog and the idle-timeout warning, both modal-style banners.
var OverlaysComponent = (function () {
    function OverlaysComponent(confirm, idle) {
        this.confirm = confirm;
        this.idle = idle;
    }
    OverlaysComponent = __decorate([
        Component({
            selector: 'app-overlays',
            template: "\n  <div class=\"dialog\" *ngIf=\"confirm.current\" role=\"alertdialog\">\n    <p>{{ confirm.current.message }}</p>\n    <button type=\"button\" (click)=\"confirm.accept()\">{{ confirm.current.confirmLabel }}</button>\n    <button type=\"button\" (click)=\"confirm.cancel()\">Cancel</button>\n  </div>\n  <div class=\"dialog idle\" *ngIf=\"idle.warning\" role=\"alert\">\n    <p>You will be signed out soon because of inactivity.</p>\n    <button type=\"button\" (click)=\"idle.stayActive()\">Stay signed in</button>\n  </div>"
        }),
        __metadata("design:paramtypes", [ConfirmService, IdleService])
    ], OverlaysComponent);
    return OverlaysComponent;
}());
export { OverlaysComponent };
