import { Component } from '@angular/core';

// Lookup page: pick an entity type and id, then manage its documents.
@Component({
  selector: 'app-documents',
  template: `
  <h2>Documents</h2>
  <form (ngSubmit)="show()">
    <label>Attached to
      <select name="entity" [(ngModel)]="entity"><option value="customer">Customer</option><option value="policy">Policy</option><option value="claim">Claim</option></select></label>
    <label>ID <input name="id" [(ngModel)]="idText" size="6"></label>
    <button [disabled]="!valid">Show documents</button>
  </form>
  <app-document-list *ngIf="shownId" [entity]="shownEntity" [entityId]="shownId"></app-document-list>`
})
export class DocumentsComponent {
  entity = 'customer';
  idText = '';
  shownEntity = '';
  shownId = 0;
  get valid(): boolean { return /^[1-9]\d*$/.test(this.idText); }
  show(): void {
    this.shownId = 0;
    // Re-assign on the next turn so the child reloads even for the same id.
    setTimeout(() => { this.shownEntity = this.entity; this.shownId = Number(this.idText); });
  }
}
