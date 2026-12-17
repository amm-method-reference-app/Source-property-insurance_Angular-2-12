import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ActionState } from '../../core/action-state';
import { TaskRow } from '../../core/models';
import { classifyDue, countByDue, todayIso } from '../../core/helpers';
import { dateValidator } from '../../core/validators';

@Component({
  selector: 'app-tasks',
  template: `
  <h2>Tasks</h2>
  <form [formGroup]="form" (ngSubmit)="create()" *ngIf="canWrite">
    <label>Title <input formControlName="title" maxlength="120"></label>
    <label>Assignee <input formControlName="assignee" placeholder="username (blank = me)"></label>
    <label>Due <input formControlName="dueDate" placeholder="YYYY-MM-DD"></label>
    <label>Related <select formControlName="entity"><option value="">None</option><option>customer</option><option>policy</option><option>claim</option></select></label>
    <label>Record ID <input formControlName="entityId" size="6"></label>
    <button [disabled]="form.invalid || state.busy">Add task</button>
  </form>
  <label><input type="checkbox" [(ngModel)]="mine" (change)="load()"> Only my tasks</label>
  <app-loading [active]="state.loading"></app-loading>
  <p class="counts">Overdue {{ counts.overdue }} | Today {{ counts.today }} | Soon {{ counts.soon }} | Later {{ counts.later }} | Done {{ counts.done }}</p>
  <p *ngIf="!rows.length && !state.loading">No tasks.</p>
  <table *ngIf="rows.length"><tr><th>Title</th><th>Assignee</th><th>Due</th><th>State</th><th>Related</th><th></th></tr>
    <tr *ngFor="let t of rows"><td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate }}</td><td [class]="'due-' + due(t)">{{ due(t) }}</td>
      <td><a *ngIf="t.entity" [routerLink]="link(t)">{{ t.entity }} {{ t.entityId }}</a></td>
      <td><button *ngIf="t.status === 'open' && canWrite" (click)="complete(t)" [disabled]="state.busy">Complete</button></td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class TasksComponent implements OnInit {
  state = new ActionState();
  form: FormGroup;
  rows: TaskRow[] = [];
  mine = false;
  today = todayIso();
  constructor(fb: FormBuilder, private api: ApiService, private session: SessionService) {
    this.form = fb.group({
      title: ['', [Validators.required, Validators.maxLength(120)]],
      assignee: [''],
      dueDate: ['', dateValidator],
      entity: [''],
      entityId: ['', Validators.pattern(/^\d*$/)]
    });
  }
  get canWrite(): boolean { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); }
  get counts(): { [k: string]: number } { return countByDue(this.rows, this.today); }
  due(t: TaskRow): string { return classifyDue(t, this.today); }
  link(t: TaskRow): string[] {
    const base = t.entity === 'customer' ? '/customer' : t.entity === 'policy' ? '/policy' : '/claims';
    return t.entity === 'claim' ? [base] : [base, String(t.entityId)];
  }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.tasks(this.mine), r => this.rows = r); }

  create(): void {
    const v = this.form.value;
    this.state.run(this.api.createTask({ title: v.title, assignee: v.assignee, dueDate: v.dueDate, entity: v.entity || undefined, entityId: v.entityId || undefined }),
      'Task added', () => { this.form.reset({ entity: '' }); this.load(); });
  }

  complete(t: TaskRow): void { this.state.run(this.api.completeTask(t.id), 'Task completed', () => this.load()); }
}
