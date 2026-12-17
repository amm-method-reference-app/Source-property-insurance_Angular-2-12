import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { ClaimsComponent } from './claims.component';
const routes: Routes = [{ path: '', component: ClaimsComponent }];

@NgModule({
  declarations: [ClaimsComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class ClaimsModule {}
