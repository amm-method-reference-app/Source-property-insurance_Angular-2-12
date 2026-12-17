var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { HttpModule } from '@angular/http';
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
import { IdleService } from './core/idle.service';
import { ConfirmService } from './shared/confirm.service';
import { OverlaysComponent } from './shared/confirm-dialog.component';
import { SortHeaderComponent } from './shared/sort-header.component';
import { LoadingComponent } from './shared/loading.component';
import { PagerComponent } from './shared/pager.component';
import { DocumentListComponent } from './shared/document-list.component';
import { MoneyPipe, StatusClassPipe, DateTimePipe } from './shared/status.pipe';
import { DashboardComponent } from './features/dashboard/dashboard.component';
import { CustomerDetailComponent } from './features/customers/customer-detail.component';
import { PolicyDetailComponent } from './features/policies/policy-detail.component';
import { BillingComponent } from './features/billing/billing.component';
import { TasksComponent } from './features/tasks/tasks.component';
import { DocumentsComponent } from './features/documents/documents.component';
import { JobsComponent } from './features/admin/jobs.component';
import { UsersComponent } from './features/admin/users.component';
import { ChangePasswordComponent } from './features/account/change-password.component';
var AppModule = (function () {
    function AppModule() {
    }
    AppModule = __decorate([
        NgModule({
            imports: [BrowserModule, FormsModule, ReactiveFormsModule, HttpModule, RouterModule.forRoot(ROUTES)],
            declarations: [AppComponent, NoticeComponent, LoginComponent, CustomersComponent, CustomerFormComponent,
                PoliciesComponent, ClaimsComponent, ReportsComponent, AuditComponent,
                LoadingComponent, OverlaysComponent, SortHeaderComponent, PagerComponent, DocumentListComponent, MoneyPipe, StatusClassPipe, DateTimePipe,
                DashboardComponent, CustomerDetailComponent, PolicyDetailComponent, BillingComponent, TasksComponent, DocumentsComponent, JobsComponent, UsersComponent, ChangePasswordComponent],
            providers: [ApiService, SessionService, AuthGuard, IdleService, ConfirmService],
            bootstrap: [AppComponent]
        })
    ], AppModule);
    return AppModule;
}());
export { AppModule };
