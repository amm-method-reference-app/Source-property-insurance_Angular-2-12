import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PoliciesComponent } from './policies.component';
import { PolicyDetailComponent } from './policy-detail.component';

const routes: Routes = [
  { path: '', component: PoliciesComponent },
  { path: ':id', component: PolicyDetailComponent }
];

@NgModule({
  declarations: [PoliciesComponent, PolicyDetailComponent],
  imports: [CommonModule, ReactiveFormsModule, SharedModule, RouterModule.forChild(routes)]
})
export class PoliciesModule {}
