import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { ROUTES } from './app.routes';
import { ApiService } from './core/api.service';
import { SessionService } from './core/session.service';
import { AuthGuard } from './core/auth.guard';
import { NoticeComponent } from './shared/notice.component';
import { LoginComponent } from './features/auth/login.component';
import { CustomersComponent } from './features/customers/customers.component';
import { CustomerFormComponent } from './features/customers/customer-form.component';
import { PoliciesComponent } from './features/policies/policies.component';
import { ClaimsComponent } from './features/claims/claims.component';
import { ReportsComponent } from './features/reports/reports.component';
import { AuditComponent } from './features/audit/audit.component';
import { StateViewComponent } from './shared/state-view.component';
import { PagerComponent } from './shared/pager.component';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { InvoicesComponent } from './features/billing/invoices.component';
import { TasksComponent } from './features/tasks/tasks.component';
import { DocumentsComponent } from './features/documents/documents.component';
import { JobsComponent } from './features/jobs/jobs.component';
import { UsersComponent } from './features/users/users.component';
import { PasswordComponent } from './features/account/password.component';
import { PolicyDetailComponent } from './features/policies/policy-detail.component';
import { CustomerDetailComponent } from './features/customers/customer-detail.component';

@NgModule({
  imports: [BrowserModule, FormsModule, ReactiveFormsModule, HttpClientModule, RouterModule.forRoot(ROUTES)],
  declarations: [AppComponent, NoticeComponent, LoginComponent, CustomersComponent, CustomerFormComponent,
    PoliciesComponent, ClaimsComponent, ReportsComponent, AuditComponent, StateViewComponent, PagerComponent,
    DashboardComponent, InvoicesComponent, TasksComponent, DocumentsComponent, JobsComponent, UsersComponent, PasswordComponent,
    PolicyDetailComponent, CustomerDetailComponent],
  providers: [ApiService, SessionService, AuthGuard],
  bootstrap: [AppComponent]
})
export class AppModule {}
