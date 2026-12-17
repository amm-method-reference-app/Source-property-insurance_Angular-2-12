import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PolicyDetailComponent } from './policy-detail.component';
const routes: Routes = [
  { path: ':id', component: PolicyDetailComponent }
];

@NgModule({
  declarations: [PolicyDetailComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class PolicyDetailModule {}
