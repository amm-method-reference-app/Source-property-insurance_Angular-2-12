import { Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';

// Angular 9 lazy loading: dynamic import() in loadChildren. canLoad stops unauthenticated chunk fetches.
export const ROUTES: Routes = [
  { path: 'login', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule) },
  { path: 'customers', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/customers/customers.module').then(m => m.CustomersModule) },
  { path: 'policies', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/policies/policies.module').then(m => m.PoliciesModule) },
  { path: 'claims', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/claims/claims.module').then(m => m.ClaimsModule) },
  { path: 'reports', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/reports/reports.module').then(m => m.ReportsModule) },
  { path: 'audit', canLoad: [AuthGuard], canActivate: [AuthGuard], data: { roles: ['admin'] },
    loadChildren: () => import('./features/audit/audit.module').then(m => m.AuditModule) },
  { path: 'dashboard', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) },
  { path: 'customer', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/customer-detail/customer-detail.module').then(m => m.CustomerDetailModule) },
  { path: 'policy', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/policy-detail/policy-detail.module').then(m => m.PolicyDetailModule) },
  { path: 'billing', canLoad: [AuthGuard], canActivate: [AuthGuard], data: { roles: ['admin', 'agent'] },
    loadChildren: () => import('./features/billing/billing.module').then(m => m.BillingModule) },
  { path: 'tasks', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/tasks/tasks.module').then(m => m.TasksModule) },
  { path: 'documents', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/documents/documents.module').then(m => m.DocumentsModule) },
  { path: 'jobs', canLoad: [AuthGuard], canActivate: [AuthGuard], data: { roles: ['admin'] },
    loadChildren: () => import('./features/jobs/jobs.module').then(m => m.JobsModule) },
  { path: 'users', canLoad: [AuthGuard], canActivate: [AuthGuard], data: { roles: ['admin'] },
    loadChildren: () => import('./features/users/users.module').then(m => m.UsersModule) },
  { path: 'account', canLoad: [AuthGuard], canActivate: [AuthGuard],
    loadChildren: () => import('./features/account/account.module').then(m => m.AccountModule) },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];
