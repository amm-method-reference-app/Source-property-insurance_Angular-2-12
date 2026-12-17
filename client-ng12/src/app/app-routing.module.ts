import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/auth.guard';
import { PermissionGuard } from './core/permission.guard';

// Feature modules are lazy-loaded (Angular 8+ dynamic import syntax).
const routes: Routes = [
  { path: 'login', loadChildren: () => import('./features/auth/auth.module').then(m => m.AuthModule) },
  { path: 'customers', canActivate: [AuthGuard], loadChildren: () => import('./features/customers/customers.module').then(m => m.CustomersModule) },
  { path: 'policies', canActivate: [AuthGuard], loadChildren: () => import('./features/policies/policies.module').then(m => m.PoliciesModule) },
  { path: 'claims', canActivate: [AuthGuard], loadChildren: () => import('./features/claims/claims.module').then(m => m.ClaimsModule) },
  { path: 'reports', canActivate: [AuthGuard], loadChildren: () => import('./features/reports/reports.module').then(m => m.ReportsModule) },
  { path: 'audit', canActivate: [PermissionGuard], data: { needs: 'audit.read' }, loadChildren: () => import('./features/audit/audit.module').then(m => m.AuditModule) },
  { path: 'dashboard', canActivate: [AuthGuard], loadChildren: () => import('./features/dashboard/dashboard.module').then(m => m.DashboardModule) },
  { path: 'billing', canActivate: [AuthGuard], loadChildren: () => import('./features/billing/billing.module').then(m => m.BillingModule) },
  { path: 'tasks', canActivate: [AuthGuard], loadChildren: () => import('./features/tasks/tasks.module').then(m => m.TasksModule) },
  { path: 'documents', canActivate: [AuthGuard], loadChildren: () => import('./features/documents/documents.module').then(m => m.DocumentsModule) },
  { path: 'jobs', canActivate: [PermissionGuard], data: { needs: 'job.run' }, loadChildren: () => import('./features/jobs/jobs.module').then(m => m.JobsModule) },
  { path: 'users', canActivate: [PermissionGuard], data: { needs: 'user.admin' }, loadChildren: () => import('./features/users/users.module').then(m => m.UsersModule) },
  { path: 'account', canActivate: [AuthGuard], loadChildren: () => import('./features/account/account.module').then(m => m.AccountModule) },
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule {}
