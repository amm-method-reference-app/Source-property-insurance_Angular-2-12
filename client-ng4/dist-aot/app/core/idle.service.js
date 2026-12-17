var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable, NgZone } from '@angular/core';
import { Router } from '@angular/router';
import { SessionService } from './session.service';
import { ApiService } from './api.service';
import { idleState } from './helpers';
export var IDLE_LIMIT_MS = 30 * 60 * 1000;
export var IDLE_WARN_MS = 2 * 60 * 1000;
// Mirrors the server's 30 minute session: signs the user out after inactivity and warns two minutes before.
var IdleService = (function () {
    function IdleService(session, api, router, zone) {
        var _this = this;
        this.session = session;
        this.api = api;
        this.router = router;
        this.zone = zone;
        this.warning = false;
        this.last = Date.now();
        this.timer = null;
        this.touch = function () { if (!_this.warning) {
            _this.last = Date.now();
        } };
    }
    IdleService.prototype.start = function () {
        var _this = this;
        if (this.timer || typeof window === 'undefined') {
            return;
        }
        this.last = Date.now();
        ['click', 'keydown', 'mousemove'].forEach(function (e) { return window.addEventListener(e, _this.touch, true); });
        this.zone.runOutsideAngular(function () { _this.timer = setInterval(function () { return _this.zone.run(function () { return _this.check(); }); }, 15000); });
    };
    IdleService.prototype.stop = function () {
        var _this = this;
        if (!this.timer) {
            return;
        }
        clearInterval(this.timer);
        this.timer = null;
        this.warning = false;
        ['click', 'keydown', 'mousemove'].forEach(function (e) { return window.removeEventListener(e, _this.touch, true); });
    };
    IdleService.prototype.stayActive = function () { this.last = Date.now(); this.warning = false; };
    IdleService.prototype.check = function (now) {
        var _this = this;
        if (now === void 0) { now = Date.now(); }
        if (!this.session.isLoggedIn) {
            this.warning = false;
            return;
        }
        var s = idleState(this.last, now, IDLE_LIMIT_MS, IDLE_WARN_MS);
        this.warning = s === 'warn';
        if (s === 'expired') {
            var done = function () { _this.session.clear(); _this.warning = false; _this.router.navigate(['/login']); };
            this.api.logout().subscribe(done, done);
        }
    };
    IdleService = __decorate([
        Injectable(),
        __metadata("design:paramtypes", [SessionService, ApiService, Router, NgZone])
    ], IdleService);
    return IdleService;
}());
export { IdleService };
