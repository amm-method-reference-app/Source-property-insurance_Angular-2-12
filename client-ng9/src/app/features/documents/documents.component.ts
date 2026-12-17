import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { DocEntity, DocumentRow } from '../../core/models';
import { documentProblem, isDocEntity, parseId, DOC_CONTENT_MAX, DOC_TITLE_MAX } from '../../core/helpers';

@Component({
  selector: 'app-documents',
  template: `
  <h2>Documents for {{ entity }} {{ entityId }}</h2>
  <app-loading [active]="state.loading"></app-loading>
  <p *ngIf="!rows.length && !state.loading">No documents yet.</p>
  <table *ngIf="rows.length"><tr><th>Title</th><th>By</th><th>Created</th></tr>
    <tr *ngFor="let d of rows"><td><a [routerLink]="['/documents/view', d.id]">{{ d.title }}</a></td><td>{{ d.createdBy }}</td><td>{{ d.createdAt }}</td></tr></table>
  <form *ngIf="canWrite" (ngSubmit)="add()">
    <h3>Add a note</h3>
    <label>Title <input name="title" [(ngModel)]="title" [attr.maxlength]="titleMax"></label>
    <label>Text <textarea name="content" [(ngModel)]="content" rows="6" cols="60"></textarea></label>
    <small>{{ content.length }} / {{ contentMax }}</small>
    <button [disabled]="!!problem || state.busy">Save document</button> <small *ngIf="problem && (title || content)">{{ problem }}</small>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class DocumentsComponent implements OnInit {
  state = new ActionState();
  rows: DocumentRow[] = [];
  entity: DocEntity = 'customer';
  entityId = 0;
  title = '';
  content = '';
  readonly titleMax = DOC_TITLE_MAX;
  readonly contentMax = DOC_CONTENT_MAX;
  constructor(private route: ActivatedRoute, private api: ApiService, private session: SessionService) {}

  get canWrite(): boolean { return !this.session.can('viewer'); }
  get problem(): string | null { return documentProblem(this.title, this.content); }

  ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      const entity = p.get('entity') || '';
      const id = parseId(p.get('entityId'));
      if (!isDocEntity(entity) || id === null) { this.state.show('Unknown record', 'error'); return; }
      this.entity = entity;
      this.entityId = id;
      this.load();
    });
  }

  load(): void { this.state.load(this.api.documents(this.entity, this.entityId), r => this.rows = r); }

  add(): void {
    if (this.problem) { return; }
    this.state.run(this.api.addDocument(this.entity, this.entityId, this.title.trim(), this.content), 'Document saved',
      () => { this.title = ''; this.content = ''; this.load(); });
  }
}
