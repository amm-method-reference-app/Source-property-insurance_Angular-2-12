var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { Pipe } from '@angular/core';
import { formatCents } from '../core/money';
import { formatDateTime, statusClass } from '../core/helpers';
var MoneyPipe = (function () {
    function MoneyPipe() {
    }
    MoneyPipe.prototype.transform = function (cents) { return cents === null || cents === undefined ? '' : formatCents(cents); };
    MoneyPipe = __decorate([
        Pipe({ name: 'money' })
    ], MoneyPipe);
    return MoneyPipe;
}());
export { MoneyPipe };
var StatusClassPipe = (function () {
    function StatusClassPipe() {
    }
    StatusClassPipe.prototype.transform = function (status) { return 'status ' + statusClass(status); };
    StatusClassPipe = __decorate([
        Pipe({ name: 'statusClass' })
    ], StatusClassPipe);
    return StatusClassPipe;
}());
export { StatusClassPipe };
var DateTimePipe = (function () {
    function DateTimePipe() {
    }
    DateTimePipe.prototype.transform = function (iso) { return formatDateTime(iso); };
    DateTimePipe = __decorate([
        Pipe({ name: 'dateTime' })
    ], DateTimePipe);
    return DateTimePipe;
}());
export { DateTimePipe };
