import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { DocumentBody } from '../../core/models';
import { parseId } from '../../core/helpers';

// Content is rendered with interpolation inside <pre>, never [innerHTML], so stored text cannot inject markup.
@Component({
  selector: 'app-document-view',
  template: `
  <app-loading [active]="state.loading"></app-loading>
  <article *ngIf="doc">
    <h2>{{ doc.title }}</h2>
    <p><a [routerLink]="['/documents', doc.entity, doc.entityId]">Back to {{ doc.entity }} {{ doc.entityId }}</a></p>
    <pre class="doc">{{ doc.content }}</pre>
  </article>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class DocumentViewComponent implements OnInit {
  state = new ActionState();
  doc: DocumentBody | null = null;
  constructor(private route: ActivatedRoute, private api: ApiService) {}
  ngOnInit(): void {
    const id = parseId(this.route.snapshot.paramMap.get('id'));
    if (id === null) { this.state.show('Unknown document', 'error'); return; }
    this.state.load(this.api.document(id), d => this.doc = d);
  }
}
