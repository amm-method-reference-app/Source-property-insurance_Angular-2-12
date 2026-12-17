"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const core_1 = require("@angular/core");
const http_1 = require("@angular/common/http");
const rxjs_1 = require("rxjs");
const operators_1 = require("rxjs/operators");
const config_1 = require("./config");
class ApiError extends Error {
    constructor(status, message) {
        super(message);
        this.status = status;
        Object.setPrototypeOf(this, ApiError.prototype);
    }
}
exports.ApiError = ApiError;
// Angular 9 HttpClient with pipeable RxJS 6 operators.
let ApiService = class ApiService {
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
            return rxjs_1.throwError(new ApiError(res.status, message));
        };
    }
    headers() {
        let h = new http_1.HttpHeaders({ 'Content-Type': 'application/json' });
        if (this.session.token) {
            h = h.set('Authorization', 'Bearer ' + this.session.token);
        }
        return h;
    }
    get(path) {
        return this.http.get(config_1.API_BASE + path, { headers: this.headers() }).pipe(operators_1.catchError(this.fail));
    }
    post(path, body) {
        return this.http.post(config_1.API_BASE + path, body, { headers: this.headers() }).pipe(operators_1.catchError(this.fail));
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
        return this.http.get(config_1.API_BASE + '/reports/policies.csv', { headers: this.headers(), responseType: 'text' }).pipe(operators_1.catchError(this.fail));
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
};
ApiService = tslib_1.__decorate([
    core_1.Injectable({ providedIn: 'root' })
], ApiService);
exports.ApiService = ApiService;
// Builds a query string from the non-empty values only.
function query(params) {
    const parts = Object.keys(params)
        .filter(k => params[k] !== undefined && params[k] !== '')
        .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
    return parts.length ? '?' + parts.join('&') : '';
}
exports.query = query;
