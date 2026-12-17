import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { CustomerDetailComponent } from './customer-detail.component';
const routes: Routes = [
  { path: ':id', component: CustomerDetailComponent }
];

@NgModule({
  declarations: [CustomerDetailComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class CustomerDetailModule {}
