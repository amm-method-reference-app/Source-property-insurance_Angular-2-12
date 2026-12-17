import { Component, Input, OnChanges } from '@angular/core';
import { ApiService } from '../core/api.service';
import { SessionService } from '../core/session.service';
import { DocumentFull, DocumentRow } from '../core/models';
import { BusyTracker } from './busy';
import { safeText } from '../core/helpers';

// Documents attached to one customer, policy or claim. Content is shown with text interpolation only.
@Component({
  selector: 'app-document-list',
  template: `
  <h3>Documents</h3>
  <app-loading [active]="state.busy"></app-loading>
  <p *ngIf="!rows.length && !state.busy">No documents.</p>
  <ul><li *ngFor="let d of rows">
    <a href="#" (click)="open(d.id); $event.preventDefault()">{{ d.title }}</a>
    <small>by {{ d.createdBy }}, {{ d.createdAt | dateTime }}</small></li></ul>
  <div *ngIf="opened" class="doc">
    <h4>{{ opened.title }}</h4>
    <pre>{{ text }}</pre>
    <button type="button" (click)="opened = null">Close</button>
  </div>
  <form (ngSubmit)="add()" *ngIf="canAdd">
    <input name="docTitle" [(ngModel)]="title" placeholder="Title" maxlength="120">
    <textarea name="docBody" [(ngModel)]="content" rows="3" placeholder="Note text"></textarea>
    <button [disabled]="state.busy || !title.trim() || !content.trim()">Add document</button>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class DocumentListComponent implements OnChanges {
  @Input() entity = '';
  @Input() entityId = 0;
  rows: DocumentRow[] = [];
  opened: DocumentFull | null = null;
  title = '';
  content = '';
  state = new BusyTracker();

  constructor(private api: ApiService, private session: SessionService) {}

  get canAdd(): boolean { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); }
  get text(): string { return this.opened ? safeText(this.opened.content) : ''; }

  ngOnChanges(): void { if (this.entity && this.entityId) { this.load(); } }

  load(): void { this.state.run(() => this.api.documents(this.entity, this.entityId), r => { this.rows = r; }); }

  open(id: number): void { this.state.run(() => this.api.document(id), d => { this.opened = d; }); }

  add(): void {
    this.state.run(() => this.api.addDocument(this.entity, this.entityId, this.title.trim(), this.content),
      () => { this.title = ''; this.content = ''; this.opened = null; this.reload(); }, () => 'Document added');
  }

  private reload(): void {
    this.api.documents(this.entity, this.entityId).subscribe(r => { this.rows = r; }, e => this.state.fail(e.message));
  }
}
