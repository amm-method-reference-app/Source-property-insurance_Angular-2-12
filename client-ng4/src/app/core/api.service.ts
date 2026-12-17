import { Injectable } from '@angular/core';
import { Http, Headers, RequestOptions, Response } from '@angular/http';
import { Observable } from 'rxjs/Observable';
import 'rxjs/add/operator/map';
import 'rxjs/add/operator/catch';
import 'rxjs/add/observable/throw';
import { API_BASE } from './config';
import { SessionService } from './session.service';
import {
  LoginResult, Dashboard, InvoiceRow, InvoicePayResult, TaskRow, NewTask, DocumentRow, DocumentFull, JobList, JobResult, UserRow, CustomerDetail, PolicyDetail, CustomerRow, NewCustomer, CreatedCustomer, Quote, PolicyRow, BoundPolicy, ClaimRow, AuditRow, User
} from './models';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
    // Needed when compiling to ES5: restore the prototype chain.
    Object.setPrototypeOf(this, ApiError.prototype);
  }
}

// Angular 4 Http (not HttpClient). Every call attaches the bearer token.
@Injectable()
export class ApiService {
  constructor(private http: Http, private session: SessionService) {}

  private options(): RequestOptions {
    const headers = new Headers({ 'Content-Type': 'application/json' });
    if (this.session.token) { headers.set('Authorization', 'Bearer ' + this.session.token); }
    return new RequestOptions({ headers: headers });
  }

  private fail = (res: Response): Observable<any> => {
    let message = 'Cannot reach the server';
    if (res.status) {
      try { message = res.json().error || message; } catch (e) { message = 'Unexpected server response'; }
    }
    if (res.status === 401) { this.session.clear(); }
    return Observable.throw(new ApiError(res.status, message));
  }

  private get<T>(path: string): Observable<T> {
    return this.http.get(API_BASE + path, this.options()).map(r => r.json() as T).catch(this.fail);
  }

  private post<T>(path: string, body: any): Observable<T> {
    return this.http.post(API_BASE + path, JSON.stringify(body), this.options()).map(r => r.json() as T).catch(this.fail);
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
  dashboard(): Observable<Dashboard> { return this.get<Dashboard>('/dashboard'); }
  customer(id: number): Observable<CustomerDetail> { return this.get<CustomerDetail>('/customers/' + id); }
  policy(id: number): Observable<PolicyDetail> { return this.get<PolicyDetail>('/policies/' + id); }
  endorse(id: number, coverageLimit: string): Observable<any> { return this.post('/policies/' + id + '/endorse', { coverageLimit }); }
  renew(id: number): Observable<any> { return this.post('/policies/' + id + '/renew', {}); }
  reinstate(id: number): Observable<any> { return this.post('/policies/' + id + '/reinstate', {}); }
  invoices(status?: string): Observable<InvoiceRow[]> { return this.get<InvoiceRow[]>('/invoices' + (status ? '?status=' + encodeURIComponent(status) : '')); }
  createInvoice(policyId: number): Observable<any> { return this.post('/invoices', { policyId }); }
  payInvoice(id: number, amount: string): Observable<InvoicePayResult> { return this.post<InvoicePayResult>('/invoices/' + id + '/payments', { amount }); }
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
  resetPassword(id: number, newPassword: string): Observable<any> { return this.post('/users/' + id + '/reset-password', { newPassword }); }
  changePassword(oldPassword: string, newPassword: string): Observable<any> { return this.post('/password', { oldPassword, newPassword }); }
  policiesCsv(): Observable<string> {
    return this.http.get(API_BASE + '/reports/policies.csv', this.options()).map(r => r.text()).catch(this.fail);
  }
}
