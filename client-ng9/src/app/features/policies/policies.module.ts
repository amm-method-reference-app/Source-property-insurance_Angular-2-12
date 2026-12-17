import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { PoliciesComponent } from './policies.component';
const routes: Routes = [{ path: '', component: PoliciesComponent }];

@NgModule({
  declarations: [PoliciesComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class PoliciesModule {}
