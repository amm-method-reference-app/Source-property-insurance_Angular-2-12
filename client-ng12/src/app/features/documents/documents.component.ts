import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { DocEntity, DocumentDetail, DocumentRow } from '../../core/models';
import { cleanDocumentText } from '../../core/workflow';
import { hasPermission } from '../../core/permissions';

@Component({
  selector: 'app-documents',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Documents</h2>
  <form [formGroup]="lookup" (ngSubmit)="load()">
    <label>Record type
      <select formControlName="entity"><option value="customer">customer</option><option value="policy">policy</option><option value="claim">claim</option></select>
    </label>
    <label>Record ID <input formControlName="entityId" size="8"></label>
    <button type="submit" [disabled]="loading || lookup.invalid">List documents</button>
  </form>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <p *ngIf="searched && !loading && !loadError && rows.length === 0">No documents for this record.</p>
  <ul *ngIf="rows.length > 0">
    <li *ngFor="let d of rows">
      <button type="button" (click)="open(d)">{{ d.title }}</button> <small>by {{ d.createdBy }} at {{ d.createdAt }}</small>
    </li>
  </ul>
  <section *ngIf="current">
    <h3>{{ current.title }}</h3>
    <pre class="doc">{{ text }}</pre>
    <button type="button" (click)="close()">Close</button>
  </section>
  <form *ngIf="canWrite" [formGroup]="addForm" (ngSubmit)="add()">
    <h3>Add a document to the record above</h3>
    <label>Title <input formControlName="title"></label>
    <label>Content <textarea formControlName="content" rows="5" cols="60"></textarea></label>
    <button type="submit" [disabled]="busy || addForm.invalid || lookup.invalid">Add document</button>
  </form>
  <app-notice [message]="message" [kind]="kind"></app-notice>`,
  styles: ['.doc { white-space: pre-wrap; border: 1px solid #ccd; padding: 8px; max-width: 70ch }']
})
export class DocumentsComponent extends BaseView implements OnInit {
  readonly lookup = new FormGroup({
    entity: new FormControl('customer', [Validators.required]),
    entityId: new FormControl('', [Validators.required, Validators.pattern(/^\d+$/)])
  });
  readonly addForm = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    content: new FormControl('', [Validators.required, Validators.maxLength(20000)])
  });
  readonly canWrite: boolean;
  rows: DocumentRow[] = [];
  current: DocumentDetail | null = null;
  text = '';
  searched = false;

  constructor(private api: ApiService, private route: ActivatedRoute, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.canWrite = hasPermission(session.user ? session.user.role : null, 'task.write');
  }

  // Deep links from the customer and policy screens arrive as ?entity=...&entityId=...
  ngOnInit(): void {
    const q = this.route.snapshot.queryParamMap;
    const entity = q.get('entity');
    const entityId = q.get('entityId');
    if (entity && entityId) {
      this.lookup.patchValue({ entity, entityId });
      if (this.lookup.valid) { this.load(); }
    }
  }

  private target(): { entity: DocEntity; entityId: number } {
    const v = this.lookup.getRawValue();
    return { entity: v.entity as DocEntity, entityId: Number(v.entityId) };
  }

  load(): void {
    const t = this.target();
    this.current = null;
    this.searched = true;
    this.fetch(this.api.documents(t.entity, t.entityId), r => { this.rows = r; });
  }

  open(d: DocumentRow): void {
    this.act(this.api.document(d.id), doc => {
      this.current = doc;
      this.text = cleanDocumentText(doc.content);
    });
  }

  close(): void { this.current = null; this.text = ''; }

  add(): void {
    const t = this.target();
    const v = this.addForm.getRawValue();
    this.act(this.api.addDocument({ ...t, title: v.title, content: v.content }), r => {
      this.show('Document ' + r.documentId + ' added', 'ok');
      this.addForm.reset({ title: '', content: '' });
      this.load();
    });
  }
}
