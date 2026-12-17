"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthInterceptor = void 0;
const core_1 = require("@angular/core");
const http_1 = require("@angular/common/http");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const session_service_1 = require("./session.service");
const api_error_1 = require("./api-error");
const config_1 = require("./config");
// Attaches the bearer token to API calls, maps errors to ApiError, and drops the session on 401.
let AuthInterceptor = class AuthInterceptor {
    constructor(session) {
        this.session = session;
    }
    intercept(req, next) {
        const isApi = req.url.startsWith(config_1.API_BASE);
        const authed = isApi && this.session.token
            ? req.clone({ setHeaders: { Authorization: 'Bearer ' + this.session.token } })
            : req;
        return next.handle(authed).pipe(operators_1.catchError((err) => {
            if (!(err instanceof http_1.HttpErrorResponse)) {
                return rxjs_1.throwError(err);
            }
            const message = this.messageFrom(err);
            if (err.status === 401) {
                this.session.clear();
            }
            return rxjs_1.throwError(new api_error_1.ApiError(err.status, message));
        }));
    }
    messageFrom(err) {
        if (err.status === 0) {
            return 'Cannot reach the server';
        }
        const body = err.error;
        return body && typeof body.error === 'string' ? body.error : 'Unexpected server response';
    }
};
AuthInterceptor = __decorate([
    core_1.Injectable(),
    __metadata("design:paramtypes", [session_service_1.SessionService])
], AuthInterceptor);
exports.AuthInterceptor = AuthInterceptor;
