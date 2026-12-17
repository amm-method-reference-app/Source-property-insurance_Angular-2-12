import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomersComponent } from './customers.component';
import { CustomerFormComponent } from './customer-form.component';
const routes: Routes = [
  { path: '', component: CustomersComponent },
  { path: 'new', component: CustomerFormComponent }
];

@NgModule({
  declarations: [CustomersComponent, CustomerFormComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CustomersModule {}
