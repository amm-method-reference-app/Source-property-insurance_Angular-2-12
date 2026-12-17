import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { JobRun } from '../../core/models';
import { ViewState } from '../../core/view-state';
import { TableView } from '../../core/table';
import { describeJob, lastRuns } from '../../core/job-info';
import { formatTimestamp } from '../../core/dates';

@Component({
  selector: 'app-jobs',
  template: `
  <h2>Batch jobs</h2>
  <app-state [state]="state"></app-state>
  <table *ngIf="names.length">
    <tr><th>Job</th><th>What it does</th><th>Last run</th><th></th></tr>
    <tr *ngFor="let n of names"><td>{{ n }}</td><td>{{ describe(n) }}</td>
      <td>{{ last[n] ? stamp(last[n].startedAt) + ' (' + last[n].affected + ' affected)' : 'never' }}</td>
      <td><button type="button" (click)="run(n)" [disabled]="state.busy">Run</button></td></tr>
  </table>
  <h3>Run history</h3>
  <label>Search <input [(ngModel)]="table.text"></label>
  <table *ngIf="table.view().total">
    <tr><th (click)="table.sortBy('startedAt')">Started{{ table.indicator('startedAt') }}</th><th>Job</th><th>Affected</th><th>Outcome</th></tr>
    <tr *ngFor="let r of table.view().items"><td>{{ stamp(r.startedAt) }}</td><td>{{ r.job }}</td><td>{{ r.affected }}</td><td>{{ r.outcome }}</td></tr>
  </table>
  <p *ngIf="!table.view().total">No runs recorded.</p>
  <app-pager [table]="table"></app-pager>`
})
export class JobsComponent implements OnInit {
  state = new ViewState();
  table = new TableView<JobRun>(['job', 'outcome'], 10);
  names: string[] = [];
  last: { [job: string]: JobRun } = {};

  constructor(private api: ApiService) {}

  ngOnInit(): void { this.load(); }
  describe(n: string): string { return describeJob(n); }
  stamp(v: string): string { return formatTimestamp(v); }

  load(): void {
    this.state.load(this.api.jobs(), l => { this.names = l.jobs; this.last = lastRuns(l.runs); this.table.setRows(l.runs); });
  }

  run(name: string): void {
    this.state.submit(this.api.runJob(name), r => r.job + ' finished: ' + r.affected + ' affected', () => this.load());
  }
}
