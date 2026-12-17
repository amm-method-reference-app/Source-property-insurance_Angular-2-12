var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (b.hasOwnProperty(p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE } from './config';
import { SessionService } from './session.service';
var ApiError = /** @class */ (function (_super) {
    __extends(ApiError, _super);
    function ApiError(status, message) {
        var _this = _super.call(this, message) || this;
        _this.status = status;
        // Needed when compiling to ES5: restore the prototype chain.
        Object.setPrototypeOf(_this, ApiError.prototype);
        return _this;
    }
    return ApiError;
}(Error));
export { ApiError };
// Angular 7 HttpClient with RxJS 6 pipeable operators. Every call attaches the bearer token.
var ApiService = /** @class */ (function () {
    function ApiService(http, session) {
        var _this = this;
        this.http = http;
        this.session = session;
        this.fail = function (err) {
            var message = 'Cannot reach the server';
            if (err.status && err.error && err.error.error) {
                message = err.error.error;
            }
            if (err.status === 401) {
                _this.session.clear();
            }
            return throwError(new ApiError(err.status || 0, message));
        };
    }
    ApiService.prototype.headers = function () {
        var headers = new HttpHeaders({ 'Content-Type': 'application/json' });
        if (this.session.token) {
            headers = headers.set('Authorization', 'Bearer ' + this.session.token);
        }
        return headers;
    };
    ApiService.prototype.get = function (path) {
        return this.http.get(API_BASE + path, { headers: this.headers() }).pipe(catchError(this.fail));
    };
    ApiService.prototype.post = function (path, body) {
        return this.http.post(API_BASE + path, body, { headers: this.headers() }).pipe(catchError(this.fail));
    };
    ApiService.prototype.login = function (username, password) { return this.post('/login', { username: username, password: password }); };
    ApiService.prototype.logout = function () { return this.post('/logout', {}); };
    ApiService.prototype.me = function () { return this.get('/me'); };
    ApiService.prototype.customers = function (q) { return this.get('/customers?q=' + encodeURIComponent(q)); };
    ApiService.prototype.createCustomer = function (c) { return this.post('/customers', c); };
    ApiService.prototype.quote = function (propertyId, coverageLimit) { return this.post('/quotes', { propertyId: propertyId, coverageLimit: coverageLimit }); };
    ApiService.prototype.bind = function (propertyId, coverageLimit, effectiveDate) {
        return this.post('/policies', { propertyId: propertyId, coverageLimit: coverageLimit, effectiveDate: effectiveDate });
    };
    ApiService.prototype.policies = function (status) { return this.get('/policies' + (status ? '?status=' + encodeURIComponent(status) : '')); };
    ApiService.prototype.decideReferral = function (id, decision) { return this.post('/policies/' + id + '/referral', { decision: decision }); };
    ApiService.prototype.cancelPolicy = function (id) { return this.post('/policies/' + id + '/cancel', {}); };
    ApiService.prototype.claims = function () { return this.get('/claims'); };
    ApiService.prototype.fileClaim = function (policyId, lossDate, description, reserve) {
        return this.post('/claims', { policyId: policyId, lossDate: lossDate, description: description, reserve: reserve });
    };
    ApiService.prototype.payClaim = function (id, amount) { return this.post('/claims/' + id + '/payments', { amount: amount }); };
    ApiService.prototype.audit = function (username) { return this.get('/audit' + (username ? '?username=' + encodeURIComponent(username) : '')); };
    ApiService.prototype.customer = function (id) { return this.get('/customers/' + id); };
    ApiService.prototype.policy = function (id) { return this.get('/policies/' + id); };
    ApiService.prototype.dashboard = function () { return this.get('/dashboard'); };
    ApiService.prototype.endorse = function (id, coverageLimit) { return this.post('/policies/' + id + '/endorse', { coverageLimit: coverageLimit }); };
    ApiService.prototype.renew = function (id) { return this.post('/policies/' + id + '/renew', {}); };
    ApiService.prototype.reinstate = function (id) { return this.post('/policies/' + id + '/reinstate', {}); };
    ApiService.prototype.invoices = function (status) {
        return this.get('/invoices' + (status ? '?status=' + encodeURIComponent(status) : ''));
    };
    ApiService.prototype.createInvoice = function (policyId) { return this.post('/invoices', { policyId: policyId }); };
    ApiService.prototype.payInvoice = function (id, amount) {
        return this.post('/invoices/' + id + '/payments', { amount: amount });
    };
    ApiService.prototype.tasks = function (mine) { return this.get('/tasks' + (mine ? '?mine=1' : '')); };
    ApiService.prototype.createTask = function (t) { return this.post('/tasks', t); };
    ApiService.prototype.completeTask = function (id) { return this.post('/tasks/' + id + '/complete', {}); };
    ApiService.prototype.documents = function (entity, entityId) {
        return this.get('/documents?entity=' + encodeURIComponent(entity) + '&entityId=' + entityId);
    };
    ApiService.prototype.document = function (id) { return this.get('/documents/' + id); };
    ApiService.prototype.addDocument = function (entity, entityId, title, content) {
        return this.post('/documents', { entity: entity, entityId: entityId, title: title, content: content });
    };
    ApiService.prototype.jobs = function () { return this.get('/jobs'); };
    ApiService.prototype.runJob = function (name) { return this.post('/jobs/' + encodeURIComponent(name) + '/run', {}); };
    ApiService.prototype.users = function () { return this.get('/users'); };
    ApiService.prototype.setUserActive = function (id, active) { return this.post('/users/' + id + '/active', { active: active }); };
    ApiService.prototype.resetPassword = function (id, newPassword) {
        return this.post('/users/' + id + '/reset-password', { newPassword: newPassword });
    };
    ApiService.prototype.changePassword = function (oldPassword, newPassword) { return this.post('/password', { oldPassword: oldPassword, newPassword: newPassword }); };
    ApiService.prototype.policiesCsv = function () {
        return this.http.get(API_BASE + '/reports/policies.csv', { headers: this.headers(), responseType: 'text' })
            .pipe(catchError(this.fail));
    };
    ApiService = __decorate([
        Injectable(),
        __metadata("design:paramtypes", [HttpClient, SessionService])
    ], ApiService);
    return ApiService;
}());
export { ApiService };
