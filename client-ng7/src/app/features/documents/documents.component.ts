import { Component } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { DocEntity, DocumentFull, DocumentRow } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { DOC_ENTITIES, MAX_DOC_CHARS, validateDocument } from '../../core/doc-rules';
import { formatTimestamp } from '../../core/dates';

// Document content is always bound as text ({{ }}), never as HTML, so stored markup is shown literally.
@Component({
  selector: 'app-documents',
  template: `
  <h2>Documents</h2>
  <app-state [state]="state"></app-state>
  <form (ngSubmit)="list()">
    <label>Attached to <select name="entity" [(ngModel)]="entity">
      <option *ngFor="let e of entities" [value]="e">{{ e }}</option></select></label>
    <label>Record ID <input name="entityId" [(ngModel)]="entityId" size="8"></label>
    <button type="submit" [disabled]="state.loading">List documents</button>
  </form>
  <table *ngIf="rows.length">
    <tr><th>Title</th><th>Added by</th><th>Added</th><th></th></tr>
    <tr *ngFor="let d of rows"><td>{{ d.title }}</td><td>{{ d.createdBy }}</td><td>{{ stamp(d.createdAt) }}</td>
      <td><button type="button" (click)="open(d)">View</button></td></tr>
  </table>
  <p *ngIf="listed && !rows.length">No documents for this record.</p>
  <section *ngIf="current">
    <h3>{{ current.title }}</h3>
    <pre>{{ current.content }}</pre>
    <button type="button" (click)="current = null">Close</button>
  </section>
  <section *ngIf="listed">
    <h3>Add document</h3>
    <label>Title <input name="title" [(ngModel)]="title"></label>
    <label>Content <textarea name="content" [(ngModel)]="content" rows="5" cols="60"></textarea></label>
    <small>{{ content.length }} / {{ max }} characters</small>
    <button type="button" (click)="add()" [disabled]="state.busy">Add</button>
  </section>`
})
export class DocumentsComponent {
  state = new ViewState();
  entities = DOC_ENTITIES;
  max = MAX_DOC_CHARS;
  entity: DocEntity = 'policy';
  entityId = '';
  rows: DocumentRow[] = [];
  current: DocumentFull | null = null;
  listed = false;
  title = '';
  content = '';

  constructor(private api: ApiService) {}

  stamp(v: string): string { return formatTimestamp(v); }

  private id(): number | null {
    return /^\d+$/.test(String(this.entityId).trim()) ? Number(this.entityId) : null;
  }

  list(): void {
    const id = this.id();
    if (id === null) { this.state.fail('Record ID must be a whole number'); return; }
    this.current = null;
    this.state.load(this.api.documents(this.entity, id), r => { this.rows = r; this.listed = true; });
  }

  open(d: DocumentRow): void {
    this.state.load(this.api.document(d.id), full => this.current = full);
  }

  add(): void {
    const id = this.id();
    const problem = validateDocument(this.title, this.content);
    if (id === null || problem) { this.state.fail(problem || 'Record ID must be a whole number'); return; }
    this.state.submit(this.api.addDocument(this.entity, id, this.title.trim(), this.content), 'Document added',
      () => { this.title = ''; this.content = ''; this.list(); });
  }
}
