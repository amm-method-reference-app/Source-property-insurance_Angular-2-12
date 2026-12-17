import { Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { JobRun } from '../../core/models';
import { BusyTracker } from '../../shared/busy';
import { jobLabel } from '../../core/helpers';

@Component({
  selector: 'app-jobs',
  template: `
  <h2>Batch jobs</h2>
  <app-loading [active]="state.busy"></app-loading>
  <ul class="jobs"><li *ngFor="let j of jobs">{{ label(j) }}
    <button type="button" (click)="run(j)" [disabled]="state.busy">Run now</button></li></ul>
  <h3>Recent runs</h3>
  <p *ngIf="!runs.length">No runs yet.</p>
  <table *ngIf="runs.length"><tr><th>Job</th><th>Started</th><th>Affected</th><th>Outcome</th><th>Detail</th></tr>
    <tr *ngFor="let r of runs"><td>{{ label(r.job) }}</td><td>{{ r.startedAt | dateTime }}</td><td>{{ r.affected }}</td>
      <td [class]="r.outcome | statusClass">{{ r.outcome }}</td><td>{{ r.detail }}</td></tr></table>
  <app-notice [message]="state.message" [kind]="state.kind"></app-notice>`
})
export class JobsComponent implements OnInit {
  jobs: string[] = [];
  runs: JobRun[] = [];
  state = new BusyTracker();
  constructor(private api: ApiService) {}
  label(name: string): string { return jobLabel(name); }
  ngOnInit(): void { this.load(); }
  load(): void { this.state.run(() => this.api.jobs(), l => { this.jobs = l.jobs; this.runs = l.runs; }); }
  run(name: string): void {
    this.state.run(() => this.api.runJob(name), r => {
      this.api.jobs().subscribe(l => { this.runs = l.runs; this.state.ok(jobLabel(r.job) + ': ' + r.affected + ' affected'); }, e => this.state.fail(e.message));
    });
  }
}
