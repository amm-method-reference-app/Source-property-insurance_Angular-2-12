import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SharedModule } from '../../shared/shared.module';
import { DocumentsComponent } from './documents.component';
import { DocumentViewComponent } from './document-view.component';
const routes: Routes = [
  { path: ':entity/:entityId', component: DocumentsComponent },
  { path: 'view/:id', component: DocumentViewComponent }
];

@NgModule({
  declarations: [DocumentsComponent, DocumentViewComponent],
  imports: [SharedModule, RouterModule.forChild(routes)]
})
export class DocumentsModule {}
