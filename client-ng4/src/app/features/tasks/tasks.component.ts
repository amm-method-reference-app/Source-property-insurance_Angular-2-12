import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { TaskRow } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { pluralize, sortTasks, todayIso } from '../../core/helpers';
import { isValidDate } from '../../core/validators';

@Component({
  selector: 'app-tasks',
  template: `
  <h2>Tasks</h2>
  <label><input type="checkbox" [(ngModel)]="mine" name="mine" (change)="load()"> Only my tasks</label>
  <label><input type="checkbox" [(ngModel)]="showDone" name="showDone"> Show completed</label>
  <app-loading [active]="state.busy"></app-loading>
  <p>{{ visible.length }} {{ label }}</p>
  <table *ngIf="visible.length">
    <tr><th>Title</th><th>Assignee</th><th>Due</th><th>Linked</th><th>Status</th><th></th></tr>
    <tr *ngFor="let t of visible" [class.overdue]="late(t)">
      <td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate || '-' }}</td>
      <td>{{ t.entity ? t.entity + ' ' + t.entityId : '-' }}</td><td>{{ t.status }}</td>
      <td><button type="button" *ngIf="t.status === 'open'" (click)="complete(t)" [disabled]="state.busy">Complete</button></td>
    </tr>
  </table>
  <form (ngSubmit)="create()" *ngIf="canCreate">
    <h3>New task</h3>
    <label>Title <input name="title" [(ngModel)]="title" maxlength="120"></label>
    <label>Assignee username <input name="assignee" [(ngModel)]="assignee"></label>
    <label>Due <input name="due" [(ngModel)]="due" placeholder="YYYY-MM-DD"></label>
    <button [disabled]="state.busy || !valid">Add task</button>
  </form>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class TasksComponent implements OnInit {
  rows: TaskRow[] = [];
  mine = true;
  showDone = false;
  title = '';
  assignee = '';
  due = '';
  state = new BusyTracker();
  private today = todayIso();

  constructor(private api: ApiService, private session: SessionService) {}

  get canCreate(): boolean { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); }
  get visible(): TaskRow[] { return sortTasks(this.rows).filter(t => this.showDone || t.status === 'open'); }
  get label(): string { return pluralize(this.visible.length, 'task').replace(/^\d+ /, ''); }
  get valid(): boolean {
    return this.title.trim().length > 0 && this.assignee.trim().length > 0 && (this.due === '' || isValidDate(this.due));
  }
  late(t: TaskRow): boolean { return t.status === 'open' && !!t.dueDate && t.dueDate < this.today; }

  ngOnInit(): void {
    if (this.session.user) { this.assignee = this.session.user.username; }
    this.load();
  }

  load(): void { this.state.run(() => this.api.tasks(this.mine), r => { this.rows = r; }); }

  create(): void {
    this.state.run(() => this.api.createTask({ title: this.title.trim(), assignee: this.assignee.trim(), dueDate: this.due }),
      () => { this.title = ''; this.due = ''; this.refresh('Task added'); });
  }

  complete(t: TaskRow): void {
    this.state.run(() => this.api.completeTask(t.id), () => this.refresh('Task completed'));
  }

  private refresh(message: string): void {
    this.api.tasks(this.mine).subscribe(r => { this.rows = r; this.state.ok(message); }, e => this.state.fail(e.message));
  }
}
