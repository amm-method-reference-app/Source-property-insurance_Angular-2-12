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
exports.ApiService = void 0;
const core_1 = require("@angular/core");
const http_1 = require("@angular/common/http");
const config_1 = require("./config");
// Typed HttpClient wrapper. Auth header and error mapping come from AuthInterceptor.
let ApiService = class ApiService {
    constructor(http) {
        this.http = http;
    }
    login(username, password) {
        return this.http.post(config_1.API_BASE + '/login', { username, password });
    }
    logout() { return this.http.post(config_1.API_BASE + '/logout', {}); }
    me() { return this.http.get(config_1.API_BASE + '/me'); }
    customers(q) {
        return this.http.get(config_1.API_BASE + '/customers', { params: new http_1.HttpParams().set('q', q) });
    }
    createCustomer(c) {
        return this.http.post(config_1.API_BASE + '/customers', c);
    }
    quote(propertyId, coverageLimit) {
        return this.http.post(config_1.API_BASE + '/quotes', { propertyId, coverageLimit });
    }
    bind(propertyId, coverageLimit, effectiveDate) {
        return this.http.post(config_1.API_BASE + '/policies', { propertyId, coverageLimit, effectiveDate });
    }
    policies(status = '') {
        let params = new http_1.HttpParams();
        if (status) {
            params = params.set('status', status);
        }
        return this.http.get(config_1.API_BASE + '/policies', { params });
    }
    decideReferral(id, decision) {
        return this.http.post(config_1.API_BASE + '/policies/' + id + '/referral', { decision });
    }
    cancelPolicy(id) { return this.http.post(config_1.API_BASE + '/policies/' + id + '/cancel', {}); }
    claims() { return this.http.get(config_1.API_BASE + '/claims'); }
    fileClaim(policyId, lossDate, description, reserve) {
        return this.http.post(config_1.API_BASE + '/claims', { policyId, lossDate, description, reserve });
    }
    payClaim(id, amount) {
        return this.http.post(config_1.API_BASE + '/claims/' + id + '/payments', { amount });
    }
    audit(username = '') {
        let params = new http_1.HttpParams();
        if (username) {
            params = params.set('username', username);
        }
        return this.http.get(config_1.API_BASE + '/audit', { params });
    }
    policiesCsv() {
        return this.http.get(config_1.API_BASE + '/reports/policies.csv', { responseType: 'text' });
    }
    customer(id) { return this.http.get(config_1.API_BASE + '/customers/' + id); }
    policy(id) { return this.http.get(config_1.API_BASE + '/policies/' + id); }
    endorse(id, coverageLimit) {
        return this.http.post(config_1.API_BASE + '/policies/' + id + '/endorse', { coverageLimit });
    }
    renew(id) { return this.http.post(config_1.API_BASE + '/policies/' + id + '/renew', {}); }
    reinstate(id) {
        return this.http.post(config_1.API_BASE + '/policies/' + id + '/reinstate', {});
    }
    invoices(status = '') {
        let params = new http_1.HttpParams();
        if (status) {
            params = params.set('status', status);
        }
        return this.http.get(config_1.API_BASE + '/invoices', { params });
    }
    createInvoice(policyId) {
        return this.http.post(config_1.API_BASE + '/invoices', { policyId });
    }
    payInvoice(id, amount) {
        return this.http.post(config_1.API_BASE + '/invoices/' + id + '/payments', { amount });
    }
    tasks(mineOnly) {
        let params = new http_1.HttpParams();
        if (mineOnly) {
            params = params.set('mine', '1');
        }
        return this.http.get(config_1.API_BASE + '/tasks', { params });
    }
    createTask(t) { return this.http.post(config_1.API_BASE + '/tasks', t); }
    completeTask(id) {
        return this.http.post(config_1.API_BASE + '/tasks/' + id + '/complete', {});
    }
    documents(entity, entityId) {
        const params = new http_1.HttpParams().set('entity', entity).set('entityId', String(entityId));
        return this.http.get(config_1.API_BASE + '/documents', { params });
    }
    document(id) { return this.http.get(config_1.API_BASE + '/documents/' + id); }
    addDocument(d) { return this.http.post(config_1.API_BASE + '/documents', d); }
    jobs() { return this.http.get(config_1.API_BASE + '/jobs'); }
    runJob(name) {
        return this.http.post(config_1.API_BASE + '/jobs/' + encodeURIComponent(name) + '/run', {});
    }
    users() { return this.http.get(config_1.API_BASE + '/users'); }
    setUserActive(id, active) {
        return this.http.post(config_1.API_BASE + '/users/' + id + '/active', { active });
    }
    resetPassword(id, newPassword) {
        return this.http.post(config_1.API_BASE + '/users/' + id + '/reset-password', { newPassword });
    }
    changePassword(oldPassword, newPassword) {
        return this.http.post(config_1.API_BASE + '/password', { oldPassword, newPassword });
    }
    dashboard() { return this.http.get(config_1.API_BASE + '/dashboard'); }
};
ApiService = __decorate([
    core_1.Injectable({ providedIn: 'root' }),
    __metadata("design:paramtypes", [http_1.HttpClient])
], ApiService);
exports.ApiService = ApiService;
