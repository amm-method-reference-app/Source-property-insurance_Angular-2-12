import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { API_BASE } from './config';
import { SessionService } from './session.service';
import {
  LoginResult, Dashboard, CustomerDetail, PolicyDetail, InvoiceRow, InvoicePayResult, TaskRow, NewTask, DocumentRow, DocumentFull, JobList, JobResult, UserRow, CustomerRow, NewCustomer, CreatedCustomer, Quote, PolicyRow, BoundPolicy, ClaimRow, AuditRow, User
} from './models';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    // Needed when compiling to ES5: restore the prototype chain.
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

// Angular 7 HttpClient with RxJS 6 pipeable operators. Every call attaches the bearer token.
@Injectable()
export class ApiService {
  constructor(private http: HttpClient, private session: SessionService) {}

  private headers(): HttpHeaders {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    if (this.session.token) { headers = headers.set('Authorization', 'Bearer ' + this.session.token); }
    return headers;
  }

  private fail = (err: HttpErrorResponse): Observable<never> => {
    let message = 'Cannot reach the server';
    if (err.status && err.error && err.error.error) { message = err.error.error; }
    if (err.status === 401) { this.session.clear(); }
    return throwError(new ApiError(err.status || 0, message));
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
  customer(id: number): Observable<CustomerDetail> { return this.get<CustomerDetail>('/customers/' + id); }
  policy(id: number): Observable<PolicyDetail> { return this.get<PolicyDetail>('/policies/' + id); }
  dashboard(): Observable<Dashboard> { return this.get<Dashboard>('/dashboard'); }
  endorse(id: number, coverageLimit: string): Observable<any> { return this.post('/policies/' + id + '/endorse', { coverageLimit }); }
  renew(id: number): Observable<any> { return this.post('/policies/' + id + '/renew', {}); }
  reinstate(id: number): Observable<any> { return this.post('/policies/' + id + '/reinstate', {}); }
  invoices(status?: string): Observable<InvoiceRow[]> {
    return this.get<InvoiceRow[]>('/invoices' + (status ? '?status=' + encodeURIComponent(status) : ''));
  }
  createInvoice(policyId: number): Observable<any> { return this.post('/invoices', { policyId }); }
  payInvoice(id: number, amount: string): Observable<InvoicePayResult> {
    return this.post<InvoicePayResult>('/invoices/' + id + '/payments', { amount });
  }
  tasks(mine: boolean): Observable<TaskRow[]> { return this.get<TaskRow[]>('/tasks' + (mine ? '?mine=1' : '')); }
  createTask(t: NewTask): Observable<any> { return this.post('/tasks', t); }
  completeTask(id: number): Observable<any> { return this.post('/tasks/' + id + '/complete', {}); }
  documents(entity: string, entityId: number): Observable<DocumentRow[]> {
    return this.get<DocumentRow[]>('/documents?entity=' + encodeURIComponent(entity) + '&entityId=' + entityId);
  }
  document(id: number): Observable<DocumentFull> { return this.get<DocumentFull>('/documents/' + id); }
  addDocument(entity: string, entityId: number, title: string, content: string): Observable<any> {
    return this.post('/documents', { entity, entityId, title, content });
  }
  jobs(): Observable<JobList> { return this.get<JobList>('/jobs'); }
  runJob(name: string): Observable<JobResult> { return this.post<JobResult>('/jobs/' + encodeURIComponent(name) + '/run', {}); }
  users(): Observable<UserRow[]> { return this.get<UserRow[]>('/users'); }
  setUserActive(id: number, active: boolean): Observable<any> { return this.post('/users/' + id + '/active', { active }); }
  resetPassword(id: number, newPassword: string): Observable<any> {
    return this.post('/users/' + id + '/reset-password', { newPassword });
  }
  changePassword(oldPassword: string, newPassword: string): Observable<any> { return this.post('/password', { oldPassword, newPassword }); }
  policiesCsv(): Observable<string> {
    return this.http.get(API_BASE + '/reports/policies.csv', { headers: this.headers(), responseType: 'text' })
      .pipe(catchError(this.fail));
  }
}
