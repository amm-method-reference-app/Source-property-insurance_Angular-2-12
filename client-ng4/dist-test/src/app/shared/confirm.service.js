"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
var core_1 = require("@angular/core");
// In-page confirmation (replaces window.confirm so it can be styled and tested).
var ConfirmService = (function () {
    function ConfirmService() {
        this.current = null;
    }
    ConfirmService.prototype.ask = function (message, onYes, confirmLabel) {
        if (confirmLabel === void 0) { confirmLabel = 'Confirm'; }
        this.current = { message: message, confirmLabel: confirmLabel, onYes: onYes };
    };
    ConfirmService.prototype.accept = function () {
        var c = this.current;
        this.current = null;
        if (c) {
            c.onYes();
        }
    };
    ConfirmService.prototype.cancel = function () { this.current = null; };
    ConfirmService = __decorate([
        core_1.Injectable()
    ], ConfirmService);
    return ConfirmService;
}());
exports.ConfirmService = ConfirmService;
