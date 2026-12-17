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
import { ApiService } from '../../core/api.service';
import { SessionService } from '../../core/session.service';
import { BusyTracker } from '../../shared/busy';
import { pluralize, sortTasks, todayIso } from '../../core/helpers';
import { isValidDate } from '../../core/validators';
var TasksComponent = (function () {
    function TasksComponent(api, session) {
        this.api = api;
        this.session = session;
        this.rows = [];
        this.mine = true;
        this.showDone = false;
        this.title = '';
        this.assignee = '';
        this.due = '';
        this.state = new BusyTracker();
        this.today = todayIso();
    }
    Object.defineProperty(TasksComponent.prototype, "canCreate", {
        get: function () { return this.session.can('admin', 'underwriter', 'agent', 'adjuster'); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(TasksComponent.prototype, "visible", {
        get: function () {
            var _this = this;
            return sortTasks(this.rows).filter(function (t) { return _this.showDone || t.status === 'open'; });
        },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(TasksComponent.prototype, "label", {
        get: function () { return pluralize(this.visible.length, 'task').replace(/^\d+ /, ''); },
        enumerable: true,
        configurable: true
    });
    Object.defineProperty(TasksComponent.prototype, "valid", {
        get: function () {
            return this.title.trim().length > 0 && this.assignee.trim().length > 0 && (this.due === '' || isValidDate(this.due));
        },
        enumerable: true,
        configurable: true
    });
    TasksComponent.prototype.late = function (t) { return t.status === 'open' && !!t.dueDate && t.dueDate < this.today; };
    TasksComponent.prototype.ngOnInit = function () {
        if (this.session.user) {
            this.assignee = this.session.user.username;
        }
        this.load();
    };
    TasksComponent.prototype.load = function () {
        var _this = this;
        this.state.run(function () { return _this.api.tasks(_this.mine); }, function (r) { _this.rows = r; });
    };
    TasksComponent.prototype.create = function () {
        var _this = this;
        this.state.run(function () { return _this.api.createTask({ title: _this.title.trim(), assignee: _this.assignee.trim(), dueDate: _this.due }); }, function () { _this.title = ''; _this.due = ''; _this.refresh('Task added'); });
    };
    TasksComponent.prototype.complete = function (t) {
        var _this = this;
        this.state.run(function () { return _this.api.completeTask(t.id); }, function () { return _this.refresh('Task completed'); });
    };
    TasksComponent.prototype.refresh = function (message) {
        var _this = this;
        this.api.tasks(this.mine).subscribe(function (r) { _this.rows = r; _this.state.ok(message); }, function (e) { return _this.state.fail(e.message); });
    };
    TasksComponent = __decorate([
        Component({
            selector: 'app-tasks',
            template: "\n  <h2>Tasks</h2>\n  <label><input type=\"checkbox\" [(ngModel)]=\"mine\" name=\"mine\" (change)=\"load()\"> Only my tasks</label>\n  <label><input type=\"checkbox\" [(ngModel)]=\"showDone\" name=\"showDone\"> Show completed</label>\n  <app-loading [active]=\"state.busy\"></app-loading>\n  <p>{{ visible.length }} {{ label }}</p>\n  <table *ngIf=\"visible.length\">\n    <tr><th>Title</th><th>Assignee</th><th>Due</th><th>Linked</th><th>Status</th><th></th></tr>\n    <tr *ngFor=\"let t of visible\" [class.overdue]=\"late(t)\">\n      <td>{{ t.title }}</td><td>{{ t.assignee }}</td><td>{{ t.dueDate || '-' }}</td>\n      <td>{{ t.entity ? t.entity + ' ' + t.entityId : '-' }}</td><td>{{ t.status }}</td>\n      <td><button type=\"button\" *ngIf=\"t.status === 'open'\" (click)=\"complete(t)\" [disabled]=\"state.busy\">Complete</button></td>\n    </tr>\n  </table>\n  <form (ngSubmit)=\"create()\" *ngIf=\"canCreate\">\n    <h3>New task</h3>\n    <label>Title <input name=\"title\" [(ngModel)]=\"title\" maxlength=\"120\"></label>\n    <label>Assignee username <input name=\"assignee\" [(ngModel)]=\"assignee\"></label>\n    <label>Due <input name=\"due\" [(ngModel)]=\"due\" placeholder=\"YYYY-MM-DD\"></label>\n    <button [disabled]=\"state.busy || !valid\">Add task</button>\n  </form>\n  <app-notice [message]=\"state.message\" [kind]=\"state.kind\"></app-notice>"
        }),
        __metadata("design:paramtypes", [ApiService, SessionService])
    ], TasksComponent);
    return TasksComponent;
}());
export { TasksComponent };
