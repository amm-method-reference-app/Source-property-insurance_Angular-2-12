import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NoticeComponent } from './notice.component';
import { LoadStateComponent } from './loading.component';
import { PagerComponent } from './pager.component';

@NgModule({
  declarations: [NoticeComponent, LoadStateComponent, PagerComponent],
  imports: [CommonModule],
  exports: [NoticeComponent, LoadStateComponent, PagerComponent]
})
export class SharedModule {}
