import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { BaseView } from '../../core/base-view';
import { JobRun } from '../../core/models';
import { JobSummary, summarizeJobs } from '../../core/workflow';

@Component({
  selector: 'app-jobs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Batch jobs</h2>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <table *ngIf="summaries.length > 0">
    <tr><th>Job</th><th>Runs</th><th>Failures</th><th>Last run</th><th>Last affected</th><th></th></tr>
    <tr *ngFor="let s of summaries">
      <td>{{ s.job }}</td><td>{{ s.runs }}</td><td>{{ s.failures }}</td><td>{{ s.lastRun || 'never' }}</td><td>{{ s.lastAffected }}</td>
      <td><button type="button" [disabled]="busy" (click)="run(s.job)">Run now</button></td>
    </tr>
  </table>
  <h3>Recent runs</h3>
  <p *ngIf="runs.length === 0">No runs yet.</p>
  <table *ngIf="runs.length > 0">
    <tr><th>#</th><th>Job</th><th>Started</th><th>Affected</th><th>Outcome</th><th>Detail</th></tr>
    <tr *ngFor="let r of runs">
      <td>{{ r.id }}</td><td>{{ r.job }}</td><td>{{ r.startedAt }}</td><td>{{ r.affected }}</td><td>{{ r.outcome }}</td><td>{{ r.detail || '' }}</td>
    </tr>
  </table>
  <app-notice [message]="message" [kind]="kind"></app-notice>`
})
export class JobsComponent extends BaseView implements OnInit {
  summaries: JobSummary[] = [];
  runs: JobRun[] = [];

  constructor(private api: ApiService, cdr: ChangeDetectorRef) { super(cdr); }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.fetch(this.api.jobs(), o => { this.runs = o.runs; this.summaries = summarizeJobs(o.jobs, o.runs); });
  }

  run(name: string): void {
    this.act(this.api.runJob(name), r => {
      this.show(r.job + ' finished: ' + r.affected + ' row(s) affected', 'ok');
      this.load();
    });
  }
}
