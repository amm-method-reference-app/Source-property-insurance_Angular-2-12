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
import { ViewState } from '../core/view-state';
// Shows the loading indicator plus the error and success messages of a ViewState.
var StateViewComponent = /** @class */ (function () {
    function StateViewComponent() {
    }
    __decorate([
        Input(),
        __metadata("design:type", ViewState)
    ], StateViewComponent.prototype, "state", void 0);
    StateViewComponent = __decorate([
        Component({
            selector: 'app-state',
            template: "\n  <p *ngIf=\"state.loading\" class=\"loading\" role=\"status\">Loading...</p>\n  <app-notice [message]=\"state.error\" kind=\"error\"></app-notice>\n  <app-notice [message]=\"state.ok\" kind=\"ok\"></app-notice>"
        })
    ], StateViewComponent);
    return StateViewComponent;
}());
export { StateViewComponent };
