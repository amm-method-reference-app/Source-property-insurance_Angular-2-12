var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Component } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { canCompleteTask, isTaskOverdue, orderTasks, taskLink } from '../../core/task-rules';
import { dateValidator } from '../../core/validators';
import { todayIso } from '../../core/dates';
var TasksComponent = /** @class */ (function () {
    function TasksComponent(fb, api, session) {
        this.api = api;
        this.session = session;
        this.state = new ViewState();
        this.table = new TableView(['title', 'assignee', 'status'], 10);
        this.mine = true;
        this.hideDone = false;
        this.today = todayIso();
        this.form = fb.group({
            title: ['', [Validators.required, Validators.maxLength(200)]],
            assignee: [''],
            dueDate: ['', dateValidator]
        });
    }
    TasksComponent.prototype.ngOnInit = function () { this.load(); };
    TasksComponent.prototype.overdue = function (t) { return isTaskOverdue(t, this.today); };
    TasksComponent.prototype.canComplete = function (t) { return canCompleteTask(t, this.session.user); };
    TasksComponent.prototype.link = function (t) { return taskLink(t); };
    TasksComponent.prototype.load = function () {
        var _this = this;
        this.state.load(this.api.tasks(this.mine), function (rows) { _this.table.setRows(orderTasks(rows)); _this.applyFilter(); });
    };
    TasksComponent.prototype.applyFilter = function () {
        this.table.setFilter(String(this.hideDone), this.hideDone ? (function (t) { return t.status === 'open'; }) : null);
    };
    TasksComponent.prototype.create = function () {
        var _this = this;
        var v = this.form.value;
        var body = { title: v.title.trim() };
        if (v.assignee && v.assignee.trim()) {
            body.assignee = v.assignee.trim();
        }
        if (v.dueDate) {
            body.dueDate = v.dueDate;
        }
        this.state.submit(this.api.createTask(body), 'Task created', function () { _this.form.reset({ title: '', assignee: '', dueDate: '' }); _this.load(); });
    };
    TasksComponent.prototype.complete = function (t) {
        var _this = this;
        this.state.submit(this.api.completeTask(t.id), 'Task completed', function () { return _this.load(); });
    };
    TasksComponent = __decorate([
        Component({
            selector: 'app-tasks',
            template: "\n  <h2>Tasks</h2>\n  <app-state [state]=\"state\"></app-state>\n  <label><input type=\"checkbox\" [(ngModel)]=\"mine\" (change)=\"load()\"> Only my tasks</label>\n  <label><input type=\"checkbox\" [(ngModel)]=\"hideDone\" (change)=\"applyFilter()\"> Hide completed</label>\n  <label>Search <input [(ngModel)]=\"table.text\"></label>\n  <table *ngIf=\"table.view().total\">\n    <tr><th>Title</th><th>Assignee</th><th>Due</th><th>Status</th><th>Linked</th><th></th></tr>\n    <tr *ngFor=\"let t of table.view().items\" [class.overdue]=\"overdue(t)\">\n      <td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate }}</td><td>{{ t.status }}</td>\n      <td><a *ngIf=\"link(t) as l\" [routerLink]=\"l\">policy {{ t.entityId }}</a></td>\n      <td><button type=\"button\" *ngIf=\"canComplete(t)\" (click)=\"complete(t)\" [disabled]=\"state.busy\">Complete</button></td></tr>\n  </table>\n  <p *ngIf=\"!table.view().total && !state.loading\">No tasks.</p>\n  <app-pager [table]=\"table\"></app-pager>\n  <h3>New task</h3>\n  <form [formGroup]=\"form\" (ngSubmit)=\"create()\">\n    <label>Title <input formControlName=\"title\"></label>\n    <label>Assignee (blank = me) <input formControlName=\"assignee\"></label>\n    <label>Due date <input formControlName=\"dueDate\" placeholder=\"YYYY-MM-DD\"></label>\n    <button type=\"submit\" [disabled]=\"form.invalid || state.busy\">Add task</button>\n  </form>"
        }),
        __metadata("design:paramtypes", [FormBuilder, ApiService, SessionService])
    ], TasksComponent);
    return TasksComponent;
}());
export { TasksComponent };
