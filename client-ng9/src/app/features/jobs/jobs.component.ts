import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { ActionState } from '../../core/action-state';
import { JobRun } from '../../core/models';
import { jobSummary, lastRunOf } from '../../core/helpers';

@Component({
  selector: 'app-jobs',
  template: `
  <h2>Batch jobs</h2>
  <app-loading [active]="state.loading"></app-loading>
  <table><tr><th>Job</th><th>Last run</th><th>Outcome</th><th>Affected</th><th></th></tr>
    <tr *ngFor="let j of jobs"><td>{{ j }}</td><td>{{ last(j)?.startedAt }}</td><td>{{ last(j)?.outcome }}</td><td>{{ last(j)?.affected }}</td>
      <td><button (click)="run(j)" [disabled]="state.busy">Run now</button></td></tr></table>
  <p>History: {{ summary.ok }} succeeded, {{ summary.failed }} failed, {{ summary.affected }} records changed.</p>
  <table *ngIf="runs.length"><tr><th>#</th><th>Job</th><th>Started</th><th>Outcome</th><th>Affected</th><th>Detail</th></tr>
    <tr *ngFor="let r of runs"><td>{{ r.id }}</td><td>{{ r.job }}</td><td>{{ r.startedAt }}</td><td>{{ r.outcome }}</td><td>{{ r.affected }}</td><td>{{ r.detail }}</td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class JobsComponent implements OnInit {
  state = new ActionState();
  jobs: string[] = [];
  runs: JobRun[] = [];
  constructor(private api: ApiService) {}
  get summary(): { ok: number; failed: number; affected: number } { return jobSummary(this.runs); }
  last(job: string): JobRun | null { return lastRunOf(this.runs, job); }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.load(this.api.jobs(), v => { this.jobs = v.jobs; this.runs = v.runs; }); }
  run(job: string): void {
    this.state.run(this.api.runJob(job), r => r.job + ': ' + r.outcome + ', ' + r.affected + ' affected', () => this.load());
  }
}
