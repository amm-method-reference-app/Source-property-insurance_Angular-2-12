import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { TasksComponent } from './tasks.component';
const routes: Routes = [
  { path: '', component: TasksComponent }
];

@NgModule({
  declarations: [TasksComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class TasksModule {}
