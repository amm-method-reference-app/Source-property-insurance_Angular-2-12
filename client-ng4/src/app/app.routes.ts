import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';
import { LoginComponent } from './features/auth/login.component';
import { CustomersComponent } from './features/customers/customers.component';
import { CustomerFormComponent } from './features/customers/customer-form.component';
import { PoliciesComponent } from './features/policies/policies.component';
import { ClaimsComponent } from './features/claims/claims.component';
import { ReportsComponent } from './features/reports/reports.component';
import { AuditComponent } from './features/audit/audit.component';

import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CustomerDetailComponent } from './features/customers/customer-detail.component';
import { PolicyDetailComponent } from './features/policies/policy-detail.component';
import { BillingComponent } from './features/billing/billing.component';
import { TasksComponent } from './features/tasks/tasks.component';
import { DocumentsComponent } from './features/documents/documents.component';
import { JobsComponent } from './features/admin/jobs.component';
import { UsersComponent } from './features/admin/users.component';
import { ChangePasswordComponent } from './features/account/change-password.component';

export const ROUTES: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'home', redirectTo: 'dashboard' },
  { path: 'dashboard', component: DashboardComponent, canActivate: [AuthGuard] },
  { path: 'customers', component: CustomersComponent, canActivate: [AuthGuard] },
  { path: 'customers/new', component: CustomerFormComponent, canActivate: [AuthGuard], data: { roles: ['admin', 'underwriter', 'agent'] } },
  { path: 'customers/:id', component: CustomerDetailComponent, canActivate: [AuthGuard] },
  { path: 'policies', component: PoliciesComponent, canActivate: [AuthGuard] },
  { path: 'policies/:id', component: PolicyDetailComponent, canActivate: [AuthGuard] },
  { path: 'billing', component: BillingComponent, canActivate: [AuthGuard], data: { roles: ['admin', 'agent', 'underwriter', 'adjuster'] } },
  { path: 'tasks', component: TasksComponent, canActivate: [AuthGuard] },
  { path: 'documents', component: DocumentsComponent, canActivate: [AuthGuard] },
  { path: 'jobs', component: JobsComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'users', component: UsersComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: 'password', component: ChangePasswordComponent, canActivate: [AuthGuard] },
  { path: 'claims', component: ClaimsComponent, canActivate: [AuthGuard] },
  { path: 'reports', component: ReportsComponent, canActivate: [AuthGuard] },
  { path: 'audit', component: AuditComponent, canActivate: [AuthGuard], data: { roles: ['admin'] } },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
