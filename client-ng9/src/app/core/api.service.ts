import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE } from './config';
import { SessionService } from './session.service';
import {
  LoginResult, CustomerRow, NewCustomer, CreatedCustomer, Quote, PolicyRow, BoundPolicy, ClaimRow, AuditRow, User,
  InvoiceRow, InvoiceCreated, InvoicePaid, Endorsed, Renewed, TaskRow, NewTask, DocumentRow, DocumentBody, DocEntity,
  JobsView, JobResult, UserRow, Dashboard, CustomerDetail, PolicyDetail
} from './models';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

// Angular 9 HttpClient with pipeable RxJS 6 operators.
@Injectable({ providedIn: 'root' })
export class ApiService {
  constructor(private http: HttpClient, private session: SessionService) {}

  private headers(): HttpHeaders {
    let h = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (this.session.token) { h = h.set('Authorization', 'Bearer ' + this.session.token); }
    return h;
  }

  private fail = (res: HttpErrorResponse): Observable<never> => {
    let message = 'Cannot reach the server';
    if (res.status) {
      message = (res.error && typeof res.error === 'object' && res.error.error) || 'Unexpected server response';
    }
    if (res.status === 401) { this.session.clear(); }
    return throwError(new ApiError(res.status, message));
  }

  private get<T>(path: string): Observable<T> {
    return this.http.get<T>(API_BASE + path, { headers: this.headers() }).pipe(catchError(this.fail));
  }

  private post<T>(path: string, body: any): Observable<T> {
    return this.http.post<T>(API_BASE + path, body, { headers: this.headers() }).pipe(catchError(this.fail));
  }

  login(username: string, password: string): Observable<LoginResult> { return this.post<LoginResult>('/login', { username, password }); }
  logout(): Observable<any> { return this.post('/logout', {}); }
  me(): Observable<User> { return this.get<User>('/me'); }
  customers(q: string): Observable<CustomerRow[]> { return this.get<CustomerRow[]>('/customers?q=' + encodeURIComponent(q)); }
  createCustomer(c: NewCustomer): Observable<CreatedCustomer> { return this.post<CreatedCustomer>('/customers', c); }
  quote(propertyId: number, coverageLimit: string): Observable<Quote> { return this.post<Quote>('/quotes', { propertyId, coverageLimit }); }
  bind(propertyId: number, coverageLimit: string, effectiveDate: string): Observable<BoundPolicy> {
    return this.post<BoundPolicy>('/policies', { propertyId, coverageLimit, effectiveDate });
  }
  policies(status?: string): Observable<PolicyRow[]> { return this.get<PolicyRow[]>('/policies' + (status ? '?status=' + encodeURIComponent(status) : '')); }
  decideReferral(id: number, decision: 'approve' | 'decline'): Observable<any> { return this.post('/policies/' + id + '/referral', { decision }); }
  cancelPolicy(id: number): Observable<any> { return this.post('/policies/' + id + '/cancel', {}); }
  claims(): Observable<ClaimRow[]> { return this.get<ClaimRow[]>('/claims'); }
  fileClaim(policyId: number, lossDate: string, description: string, reserve: string): Observable<any> {
    return this.post('/claims', { policyId, lossDate, description, reserve });
  }
  payClaim(id: number, amount: string): Observable<any> { return this.post('/claims/' + id + '/payments', { amount }); }
  audit(username: string): Observable<AuditRow[]> { return this.get<AuditRow[]>('/audit' + (username ? '?username=' + encodeURIComponent(username) : '')); }
  policiesCsv(): Observable<string> {
    return this.http.get(API_BASE + '/reports/policies.csv', { headers: this.headers(), responseType: 'text' }).pipe(catchError(this.fail));
  }

  customer(id: number): Observable<CustomerDetail> { return this.get<CustomerDetail>('/customers/' + id); }
  policy(id: number): Observable<PolicyDetail> { return this.get<PolicyDetail>('/policies/' + id); }

  // ---- policy servicing ----
  endorse(id: number, coverageLimit: string): Observable<Endorsed> { return this.post<Endorsed>('/policies/' + id + '/endorse', { coverageLimit }); }
  renew(id: number): Observable<Renewed> { return this.post<Renewed>('/policies/' + id + '/renew', {}); }
  reinstate(id: number): Observable<any> { return this.post('/policies/' + id + '/reinstate', {}); }

  // ---- billing ----
  invoices(status?: string): Observable<InvoiceRow[]> { return this.get<InvoiceRow[]>('/invoices' + query({ status })); }
  createInvoice(policyId: number): Observable<InvoiceCreated> { return this.post<InvoiceCreated>('/invoices', { policyId }); }
  payInvoice(id: number, amount: string): Observable<InvoicePaid> { return this.post<InvoicePaid>('/invoices/' + id + '/payments', { amount }); }

  // ---- tasks and documents ----
  tasks(mineOnly: boolean): Observable<TaskRow[]> { return this.get<TaskRow[]>('/tasks' + query({ mine: mineOnly ? '1' : '' })); }
  createTask(t: NewTask): Observable<{ taskId: number }> { return this.post<{ taskId: number }>('/tasks', t); }
  completeTask(id: number): Observable<any> { return this.post('/tasks/' + id + '/complete', {}); }
  documents(entity: DocEntity, entityId: number): Observable<DocumentRow[]> {
    return this.get<DocumentRow[]>('/documents' + query({ entity, entityId: String(entityId) }));
  }
  document(id: number): Observable<DocumentBody> { return this.get<DocumentBody>('/documents/' + id); }
  addDocument(entity: DocEntity, entityId: number, title: string, content: string): Observable<{ documentId: number }> {
    return this.post<{ documentId: number }>('/documents', { entity, entityId, title, content });
  }

  // ---- operations and administration ----
  jobs(): Observable<JobsView> { return this.get<JobsView>('/jobs'); }
  runJob(name: string): Observable<JobResult> { return this.post<JobResult>('/jobs/' + encodeURIComponent(name) + '/run', {}); }
  users(): Observable<UserRow[]> { return this.get<UserRow[]>('/users'); }
  setUserActive(id: number, active: boolean): Observable<any> { return this.post('/users/' + id + '/active', { active }); }
  resetPassword(id: number, newPassword: string): Observable<any> { return this.post('/users/' + id + '/reset-password', { newPassword }); }
  changePassword(oldPassword: string, newPassword: string): Observable<any> { return this.post('/password', { oldPassword, newPassword }); }
  dashboard(): Observable<Dashboard> { return this.get<Dashboard>('/dashboard'); }
}

// Builds a query string from the non-empty values only.
export function query(params: { [k: string]: string | undefined }): string {
  const parts = Object.keys(params)
    .filter(k => params[k] !== undefined && params[k] !== '')
    .map(k => encodeURIComponent(k) + '=' + encodeURIComponent(params[k] as string));
  return parts.length ? '?' + parts.join('&') : '';
}
