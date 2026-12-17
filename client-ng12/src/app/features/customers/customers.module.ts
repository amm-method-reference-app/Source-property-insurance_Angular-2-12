import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomersComponent } from './customers.component';
import { CustomerFormComponent } from './customer-form.component';
import { CustomerDetailComponent } from './customer-detail.component';

const routes: Routes = [
  { path: '', component: CustomersComponent },
  { path: 'new', component: CustomerFormComponent },
  { path: ':id', component: CustomerDetailComponent }
];

@NgModule({
  declarations: [CustomersComponent, CustomerFormComponent, CustomerDetailComponent],
  imports: [CommonModule, ReactiveFormsModule, SharedModule, RouterModule.forChild(routes)]
})
export class CustomersModule {}
