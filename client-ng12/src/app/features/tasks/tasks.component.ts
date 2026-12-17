import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BaseView } from '../../core/base-view';
import { Role, TaskRow } from '../../core/models';
import { dateValidator } from '../../core/validators';
import { Page, canCompleteTask, entityLink, isOverdue, paginate, sortTasks, todayIso } from '../../core/workflow';
import { hasPermission } from '../../core/permissions';

@Component({
  selector: 'app-tasks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Tasks</h2>
  <form *ngIf="canWrite" [formGroup]="form" (ngSubmit)="create()">
    <label>Title <input formControlName="title"></label>
    <label>Assignee <input formControlName="assignee" placeholder="(me)"></label>
    <label>Due <input formControlName="dueDate" placeholder="YYYY-MM-DD"></label>
    <label>Entity <select formControlName="entity"><option value="">none</option><option value="customer">customer</option><option value="policy">policy</option><option value="claim">claim</option></select></label>
    <label>Entity ID <input formControlName="entityId" size="6"></label>
    <button type="submit" [disabled]="busy || form.invalid">Add task</button>
  </form>
  <label><input type="checkbox" [formControl]="mine" (change)="load()"> Only my tasks</label>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <p *ngIf="!loading && !loadError && rows.length === 0">No tasks.</p>
  <table *ngIf="rows.length > 0">
    <tr><th>Title</th><th>Assignee</th><th>Due</th><th>Linked</th><th>Status</th><th></th></tr>
    <tr *ngFor="let t of view.items" [class.overdue]="overdue(t)">
      <td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate || '-' }}<span *ngIf="overdue(t)"> (overdue)</span></td>
      <td>
        <a *ngIf="link(t) as l; else plain" [routerLink]="l">{{ t.entity }} #{{ t.entityId }}</a>
        <ng-template #plain>{{ t.entity ? t.entity + ' #' + t.entityId : '-' }}</ng-template>
      </td><td>{{ t.status }}</td>
      <td><button type="button" *ngIf="completable(t)" [disabled]="busy" (click)="complete(t)">Complete</button></td>
    </tr>
  </table>
  <app-pager [page]="view.page" [pages]="view.pages" [total]="view.total" (go)="goto($event)"></app-pager>
  <app-notice [message]="message" [kind]="kind"></app-notice>`,
  styles: ['.overdue td { color: #a00 }']
})
export class TasksComponent extends BaseView implements OnInit {
  readonly form = new FormGroup({
    title: new FormControl('', [Validators.required, Validators.maxLength(120)]),
    assignee: new FormControl(''),
    dueDate: new FormControl('', [(c) => (c.value ? dateValidator(c) : null)]),
    entity: new FormControl(''),
    entityId: new FormControl('', [Validators.pattern(/^\d*$/)])
  });
  readonly mine = new FormControl(false);
  readonly canWrite: boolean;
  rows: TaskRow[] = [];
  view: Page<TaskRow> = paginate([], 1, 10);
  private readonly username: string;
  private readonly role: Role;
  private today = todayIso();

  constructor(private api: ApiService, session: SessionService, cdr: ChangeDetectorRef) {
    super(cdr);
    this.username = session.user ? session.user.username : '';
    this.role = session.user ? session.user.role : 'viewer';
    this.canWrite = hasPermission(this.role, 'task.write');
  }

  ngOnInit(): void { this.load(); }
  link(t: TaskRow): string[] | null { return entityLink(t.entity, t.entityId); }
  goto(page: number): void { this.view = paginate(this.rows, page, 10); this.cdr.markForCheck(); }
  overdue(t: TaskRow): boolean { return isOverdue(t, this.today); }
  completable(t: TaskRow): boolean { return canCompleteTask(t, this.username, this.role); }

  load(): void {
    this.today = todayIso();
    this.fetch(this.api.tasks(!!this.mine.value), r => { this.rows = sortTasks(r); this.view = paginate(this.rows, this.view.page, 10); });
  }

  create(): void {
    const v = this.form.getRawValue();
    const entityOk = !v.entity || v.entityId;
    if (!entityOk) { this.show('Enter an entity ID for the linked record', 'error'); return; }
    this.act(this.api.createTask(v), r => {
      this.show('Task ' + r.taskId + ' added', 'ok');
      this.form.reset({ title: '', assignee: '', dueDate: '', entity: '', entityId: '' });
      this.load();
    });
  }

  complete(t: TaskRow): void {
    this.act(this.api.completeTask(t.id), () => { this.show('Task completed', 'ok'); this.load(); });
  }
}
