import { Component, input } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Project } from '../../../core/models/models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';

@Component({
  selector: 'app-project-card',
  standalone: true,
  imports: [RouterLink, DatePipe, StatusBadgeComponent, PriorityBadgeComponent, ProgressBarComponent],
  template: `
    <a class="card project-card" [routerLink]="['/proyectos', project().id]" [class.late]="project().status === 'ATRASADO'">
      <div class="top">
        <app-status-badge [status]="project().status!" />
        <app-priority-badge [priority]="project().priority" />
      </div>
      <h3>{{ project().title }}</h3>
      <p class="muted desc">{{ project().description }}</p>
      <div class="meta">
        <span>👤 {{ project().client_name }}</span>
        <span>📅 {{ project().due_date | date:'dd-MM-yyyy' }}</span>
      </div>
      <app-progress-bar [value]="project().progress ?? 0" />
      @if (project().status !== 'FINALIZADO') {
        @if ((project().days_remaining ?? 0) < 0) {
          <span class="alert danger mini">Vencido hace {{ -(project().days_remaining ?? 0) }} día(s)</span>
        } @else if ((project().days_remaining ?? 99) <= 7) {
          <span class="alert warning mini">Vence en {{ project().days_remaining }} día(s)</span>
        }
        @if ((project().late_deliverables ?? 0) > 0) {
          <span class="alert danger mini">{{ project().late_deliverables }} entregable(s) atrasado(s)</span>
        }
      }
    </a>`,
  styles: [`
    .project-card { display: flex; flex-direction: column; gap: 8px; text-decoration: none; color: inherit; transition: transform .15s, box-shadow .15s; }
    .project-card:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(15,23,42,.1); }
    .project-card.late { border-top: 3px solid var(--danger); }
    .top { display: flex; justify-content: space-between; gap: 6px; flex-wrap: wrap; }
    h3 { margin: 4px 0 0; font-size: 1.05rem; }
    .desc { margin: 0; font-size: .87rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .meta { display: flex; justify-content: space-between; font-size: .82rem; color: var(--muted); flex-wrap: wrap; gap: 4px; }
  `],
})
export class ProjectCardComponent {
  project = input.required<Project>();
}
