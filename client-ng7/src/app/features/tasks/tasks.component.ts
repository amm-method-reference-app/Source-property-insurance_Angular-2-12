import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { TaskRow } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { canCompleteTask, isTaskOverdue, orderTasks, taskLink } from '../../core/task-rules';
import { dateValidator } from '../../core/validators';
import { todayIso } from '../../core/dates';

@Component({
  selector: 'app-tasks',
  template: `
  <h2>Tasks</h2>
  <app-state [state]="state"></app-state>
  <label><input type="checkbox" [(ngModel)]="mine" (change)="load()"> Only my tasks</label>
  <label><input type="checkbox" [(ngModel)]="hideDone" (change)="applyFilter()"> Hide completed</label>
  <label>Search <input [(ngModel)]="table.text"></label>
  <table *ngIf="table.view().total">
    <tr><th>Title</th><th>Assignee</th><th>Due</th><th>Status</th><th>Linked</th><th></th></tr>
    <tr *ngFor="let t of table.view().items" [class.overdue]="overdue(t)">
      <td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate }}</td><td>{{ t.status }}</td>
      <td><a *ngIf="link(t) as l" [routerLink]="l">policy {{ t.entityId }}</a></td>
      <td><button type="button" *ngIf="canComplete(t)" (click)="complete(t)" [disabled]="state.busy">Complete</button></td></tr>
  </table>
  <p *ngIf="!table.view().total && !state.loading">No tasks.</p>
  <app-pager [table]="table"></app-pager>
  <h3>New task</h3>
  <form [formGroup]="form" (ngSubmit)="create()">
    <label>Title <input formControlName="title"></label>
    <label>Assignee (blank = me) <input formControlName="assignee"></label>
    <label>Due date <input formControlName="dueDate" placeholder="YYYY-MM-DD"></label>
    <button type="submit" [disabled]="form.invalid || state.busy">Add task</button>
  </form>`
})
export class TasksComponent implements OnInit {
  state = new ViewState();
  table = new TableView<TaskRow>(['title', 'assignee', 'status'], 10);
  form: FormGroup;
  mine = true;
  hideDone = false;
  today = todayIso();

  constructor(fb: FormBuilder, private api: ApiService, private session: SessionService) {
    this.form = fb.group({
      title: ['', [Validators.required, Validators.maxLength(200)]],
      assignee: [''],
      dueDate: ['', dateValidator]
    });
  }

  ngOnInit(): void { this.load(); }
  overdue(t: TaskRow): boolean { return isTaskOverdue(t, this.today); }
  canComplete(t: TaskRow): boolean { return canCompleteTask(t, this.session.user); }
  link(t: TaskRow): string[] | null { return taskLink(t); }

  load(): void {
    this.state.load(this.api.tasks(this.mine), rows => { this.table.setRows(orderTasks(rows)); this.applyFilter(); });
  }

  applyFilter(): void {
    this.table.setFilter(String(this.hideDone), this.hideDone ? (t => t.status === 'open') : null);
  }

  create(): void {
    const v = this.form.value;
    const body: any = { title: v.title.trim() };
    if (v.assignee && v.assignee.trim()) { body.assignee = v.assignee.trim(); }
    if (v.dueDate) { body.dueDate = v.dueDate; }
    this.state.submit(this.api.createTask(body), 'Task created', () => { this.form.reset({ title: '', assignee: '', dueDate: '' }); this.load(); });
  }

  complete(t: TaskRow): void {
    this.state.submit(this.api.completeTask(t.id), 'Task completed', () => this.load());
  }
}
