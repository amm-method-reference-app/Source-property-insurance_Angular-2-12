import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { NoticeComponent } from './notice.component';
import { LoadingComponent } from './loading.component';
import { CentsPipe } from './money.pipe';

@NgModule({
  declarations: [NoticeComponent, LoadingComponent, CentsPipe],
  imports: [CommonModule],
  exports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule, NoticeComponent, LoadingComponent, CentsPipe]
})
export class SharedModule {}
