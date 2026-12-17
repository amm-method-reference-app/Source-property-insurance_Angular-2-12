import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE } from './config';
import {
  LoginResult, CustomerRow, NewCustomer, CreatedCustomer, Quote, PolicyRow, BoundPolicy, ClaimRow, AuditRow, User,
  InvoiceRow, InvoiceStatus, PolicyDetail, Endorsement, Renewal, InvoicePayment, TaskRow, NewTask, DocumentRow, DocumentDetail,
  NewDocument, JobsOverview, JobResult, UserRow, DashboardData, DocEntity, CustomerDetail
} from './models';

// Typed HttpClient wrapper. Auth header and error mapping come from AuthInterceptor.
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient) {}

  login(username: string, password: string): Observable<LoginResult> {
    return this.http.post<LoginResult>(API_BASE + '/login', { username, password });
  }
  logout(): Observable<unknown> { return this.http.post(API_BASE + '/logout', {}); }
  me(): Observable<User> { return this.http.get<User>(API_BASE + '/me'); }
  customers(q: string): Observable<CustomerRow[]> {
    return this.http.get<CustomerRow[]>(API_BASE + '/customers', { params: new HttpParams().set('q', q) });
  }
  createCustomer(c: NewCustomer): Observable<CreatedCustomer> {
    return this.http.post<CreatedCustomer>(API_BASE + '/customers', c);
  }
  quote(propertyId: number, coverageLimit: string): Observable<Quote> {
    return this.http.post<Quote>(API_BASE + '/quotes', { propertyId, coverageLimit });
  }
  bind(propertyId: number, coverageLimit: string, effectiveDate: string): Observable<BoundPolicy> {
    return this.http.post<BoundPolicy>(API_BASE + '/policies', { propertyId, coverageLimit, effectiveDate });
  }
  policies(status = ''): Observable<PolicyRow[]> {
    let params = new HttpParams();
    if (status) { params = params.set('status', status); }
    return this.http.get<PolicyRow[]>(API_BASE + '/policies', { params });
  }
  decideReferral(id: number, decision: 'approve' | 'decline'): Observable<unknown> {
    return this.http.post(API_BASE + '/policies/' + id + '/referral', { decision });
  }
  cancelPolicy(id: number): Observable<unknown> { return this.http.post(API_BASE + '/policies/' + id + '/cancel', {}); }
  claims(): Observable<ClaimRow[]> { return this.http.get<ClaimRow[]>(API_BASE + '/claims'); }
  fileClaim(policyId: number, lossDate: string, description: string, reserve: string): Observable<{ claimId: number; claimNo: string }> {
    return this.http.post<{ claimId: number; claimNo: string }>(API_BASE + '/claims', { policyId, lossDate, description, reserve });
  }
  payClaim(id: number, amount: string): Observable<unknown> {
    return this.http.post(API_BASE + '/claims/' + id + '/payments', { amount });
  }
  audit(username = ''): Observable<AuditRow[]> {
    let params = new HttpParams();
    if (username) { params = params.set('username', username); }
    return this.http.get<AuditRow[]>(API_BASE + '/audit', { params });
  }
  policiesCsv(): Observable<string> {
    return this.http.get(API_BASE + '/reports/policies.csv', { responseType: 'text' });
  }

  customer(id: number): Observable<CustomerDetail> { return this.http.get<CustomerDetail>(API_BASE + '/customers/' + id); }
  policy(id: number): Observable<PolicyDetail> { return this.http.get<PolicyDetail>(API_BASE + '/policies/' + id); }
  endorse(id: number, coverageLimit: string): Observable<Endorsement> {
    return this.http.post<Endorsement>(API_BASE + '/policies/' + id + '/endorse', { coverageLimit });
  }
  renew(id: number): Observable<Renewal> { return this.http.post<Renewal>(API_BASE + '/policies/' + id + '/renew', {}); }
  reinstate(id: number): Observable<{ policyId: number; status: string }> {
    return this.http.post<{ policyId: number; status: string }>(API_BASE + '/policies/' + id + '/reinstate', {});
  }
  invoices(status: InvoiceStatus | '' = ''): Observable<InvoiceRow[]> {
    let params = new HttpParams();
    if (status) { params = params.set('status', status); }
    return this.http.get<InvoiceRow[]>(API_BASE + '/invoices', { params });
  }
  createInvoice(policyId: number): Observable<{ invoiceId: number; amountCents: number }> {
    return this.http.post<{ invoiceId: number; amountCents: number }>(API_BASE + '/invoices', { policyId });
  }
  payInvoice(id: number, amount: string): Observable<InvoicePayment> {
    return this.http.post<InvoicePayment>(API_BASE + '/invoices/' + id + '/payments', { amount });
  }
  tasks(mineOnly: boolean): Observable<TaskRow[]> {
    let params = new HttpParams();
    if (mineOnly) { params = params.set('mine', '1'); }
    return this.http.get<TaskRow[]>(API_BASE + '/tasks', { params });
  }
  createTask(t: NewTask): Observable<{ taskId: number }> { return this.http.post<{ taskId: number }>(API_BASE + '/tasks', t); }
  completeTask(id: number): Observable<{ taskId: number; status: string }> {
    return this.http.post<{ taskId: number; status: string }>(API_BASE + '/tasks/' + id + '/complete', {});
  }
  documents(entity: DocEntity, entityId: number): Observable<DocumentRow[]> {
    const params = new HttpParams().set('entity', entity).set('entityId', String(entityId));
    return this.http.get<DocumentRow[]>(API_BASE + '/documents', { params });
  }
  document(id: number): Observable<DocumentDetail> { return this.http.get<DocumentDetail>(API_BASE + '/documents/' + id); }
  addDocument(d: NewDocument): Observable<{ documentId: number }> { return this.http.post<{ documentId: number }>(API_BASE + '/documents', d); }
  jobs(): Observable<JobsOverview> { return this.http.get<JobsOverview>(API_BASE + '/jobs'); }
  runJob(name: string): Observable<JobResult> {
    return this.http.post<JobResult>(API_BASE + '/jobs/' + encodeURIComponent(name) + '/run', {});
  }
  users(): Observable<UserRow[]> { return this.http.get<UserRow[]>(API_BASE + '/users'); }
  setUserActive(id: number, active: boolean): Observable<{ userId: number; active: boolean }> {
    return this.http.post<{ userId: number; active: boolean }>(API_BASE + '/users/' + id + '/active', { active });
  }
  resetPassword(id: number, newPassword: string): Observable<{ userId: number }> {
    return this.http.post<{ userId: number }>(API_BASE + '/users/' + id + '/reset-password', { newPassword });
  }
  changePassword(oldPassword: string, newPassword: string): Observable<{ ok: boolean }> {
    return this.http.post<{ ok: boolean }>(API_BASE + '/password', { oldPassword, newPassword });
  }
  dashboard(): Observable<DashboardData> { return this.http.get<DashboardData>(API_BASE + '/dashboard'); }
}
