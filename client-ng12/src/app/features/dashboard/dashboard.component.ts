import { ChangeDetectionStrategy, ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { ApiService } from '../../core/api.service';
import { BaseView } from '../../core/base-view';
import { Tile, dashboardTiles } from '../../core/workflow';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
  <h2>Dashboard</h2>
  <app-load-state [loading]="loading" [error]="loadError" (retry)="load()"></app-load-state>
  <div class="tiles" *ngIf="tiles.length > 0">
    <a *ngFor="let t of tiles" class="tile" [routerLink]="t.link">
      <strong>{{ t.value }}</strong><br><span>{{ t.label }}</span>
    </a>
  </div>
  <button type="button" (click)="load()" [disabled]="loading">Refresh</button>`,
  styles: ['.tiles { display: flex; flex-wrap: wrap; gap: 12px; margin: 12px 0 } .tile { border: 1px solid #ccd; padding: 12px 18px; text-decoration: none; min-width: 140px }']
})
export class DashboardComponent extends BaseView implements OnInit {
  tiles: Tile[] = [];

  constructor(private api: ApiService, cdr: ChangeDetectorRef) { super(cdr); }

  ngOnInit(): void { this.load(); }

  load(): void {
    this.fetch(this.api.dashboard(), d => { this.tiles = dashboardTiles(d); });
  }
}
