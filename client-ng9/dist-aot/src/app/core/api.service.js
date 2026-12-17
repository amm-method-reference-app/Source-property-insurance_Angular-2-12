import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE } from './config';
import { SessionService } from './session.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common/http";
import * as i2 from "./session.service";
export class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}
// Angular 9 HttpClient with pipeable RxJS 6 operators.
export class ApiService {
    constructor(http, session) {
        this.http = http;
        this.session = session;
        this.fail = (res) => {
            let message = 'Cannot reach the server';
            if (res.status) {
                message = (res.error && typeof res.error === 'object' && res.error.error) || 'Unexpected server response';
            }
            if (res.status === 401) {
                this.session.clear();
            }
            return throwError(new ApiError(res.status, message));
        };
    }
    headers() {
        let h = new HttpHeaders({ 'Content-Type': 'application/json' });
        if (this.session.token) {
            h = h.set('Authorization', 'Bearer ' + this.session.token);
        }
        return h;
    }
    get(path) {
        return this.http.get(API_BASE + path, { headers: this.headers() }).pipe(catchError(this.fail));
    }
    post(path, body) {
        return this.http.post(API_BASE + path, body, { headers: this.headers() }).pipe(catchError(this.fail));
    }
    login(username, password) { return this.post('/login', { username, password }); }
    logout() { return this.post('/logout', {}); }
    me() { return this.get('/me'); }
    customers(q) { return this.get('/customers?q=' + encodeURIComponent(q)); }
    createCustomer(c) { return this.post('/customers', c); }
    quote(propertyId, coverageLimit) { return this.post('/quotes', { propertyId, coverageLimit }); }
    bind(propertyId, coverageLimit, effectiveDate) {
        return this.post('/policies', { propertyId, coverageLimit, effectiveDate });
    }
    policies(status) { return this.get('/policies' + (status ? '?status=' + encodeURIComponent(status) : '')); }
    decideReferral(id, decision) { return this.post('/policies/' + id + '/referral', { decision }); }
    cancelPolicy(id) { return this.post('/policies/' + id + '/cancel', {}); }
    claims() { return this.get('/claims'); }
    fileClaim(policyId, lossDate, description, reserve) {
        return this.post('/claims', { policyId, lossDate, description, reserve });
    }
    payClaim(id, amount) { return this.post('/claims/' + id + '/payments', { amount }); }
    audit(username) { return this.get('/audit' + (username ? '?username=' + encodeURIComponent(username) : '')); }
    policiesCsv() {
        return this.http.get(API_BASE + '/reports/policies.csv', { headers: this.headers(), responseType: 'text' }).pipe(catchError(this.fail));
    }
    customer(id) { return this.get('/customers/' + id); }
    policy(id) { return this.get('/policies/' + id); }
    // ---- policy servicing ----
    endorse(id, coverageLimit) { return this.post('/policies/' + id + '/endorse', { coverageLimit }); }
    renew(id) { return this.post('/policies/' + id + '/renew', {}); }
    reinstate(id) { return this.post('/policies/' + id + '/reinstate', {}); }
    // ---- billing ----
    invoices(status) { return this.get('/invoices' + query({ status })); }
    createInvoice(policyId) { return this.post('/invoices', { policyId }); }
    payInvoice(id, amount) { return this.post('/invoices/' + id + '/payments', { amount }); }
    // ---- tasks and documents ----
    tasks(mineOnly) { return this.get('/tasks' + query({ mine: mineOnly ? '1' : '' })); }
    createTask(t) { return this.post('/tasks', t); }
    completeTask(id) { return this.post('/tasks/' + id + '/complete', {}); }
    documents(entity, entityId) {
        return this.get('/documents' + query({ entity, entityId: String(entityId) }));
    }
    document(id) { return this.get('/documents/' + id); }
    addDocument(entity, entityId, title, content) {
        return this.post('/documents', { entity, entityId, title, content });
    }
    // ---- operations and administration ----
    jobs() { return this.get('/jobs'); }
    runJob(name) { return this.post('/jobs/' + encodeURIComponent(name) + '/run', {}); }
    users() { return this.get('/users'); }
    setUserActive(id, active) { return this.post('/users/' + id + '/active', { active }); }
    resetPassword(id, newPassword) { return this.post('/users/' + id + '/reset-password', { newPassword }); }
    changePassword(oldPassword, newPassword) { return this.post('/password', { oldPassword, newPassword }); }
    dashboard() { return this.get('/dashboard'); }
}
ApiService.ɵfac = function ApiService_Factory(t) { return new (t || ApiService)(i0.ɵɵinject(i1.HttpClient), i0.ɵɵinject(i2.SessionService)); };
ApiService.ɵprov = i0.ɵɵdefineInjectable({ token: ApiService, factory: ApiService.ɵfac, providedIn: 'root' });
/*@__PURE__*/ (function () { i0.ɵsetClassMetadata(ApiService, [{
        type: Injectable,
        args: [{ providedIn: 'root' }]
    }], function () { return [{ type: i1.HttpClient }, { type: i2.SessionService }]; }, null); })();
// Builds a query string from the non-empty values only.
export function query(params) {
    const parts = Object.keys(params)
        .filter(k => params[k] !== undefined && params[k] !== '')
        .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    return parts.length ? '?' + parts.join('&') : '';
}
