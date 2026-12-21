import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/services/api.service';
import { NotificationService } from '../../core/services/notification.service';
import { Dashboard, Project, PRIORITY_LABELS, STATUS_LABELS } from '../../core/models/models';
import { StatCardComponent } from '../../shared/components/stat-card.component';
import { DonutChartComponent } from '../../shared/components/donut-chart.component';
import { BarChartComponent } from '../../shared/components/bar-chart.component';
import { ProjectCardComponent } from '../projects/project-card/project-card.component';

export const STATUS_COLORS = { PENDIENTE: '#94a3b8', EN_PROGRESO: '#3b82f6', FINALIZADO: '#10b981', ATRASADO: '#ef4444' };

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, StatCardComponent, DonutChartComponent, BarChartComponent, ProjectCardComponent],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnInit {
  private api = inject(ApiService);
  notif = inject(NotificationService);
  data = signal<Dashboard | null>(null);
  urgent = signal<Project[]>([]);

  statusSlices = computed(() => {
    const d = this.data();
    if (!d) return [];
    return (Object.keys(STATUS_LABELS) as (keyof typeof STATUS_LABELS)[]).map(k => ({
      label: STATUS_LABELS[k], value: d.by_status[k], color: STATUS_COLORS[k],
    }));
  });
  priorityBars = computed(() => {
    const d = this.data();
    const colors = { BAJA: '#10b981', MEDIA: '#f59e0b', ALTA: '#ef4444' };
    return d ? (Object.keys(PRIORITY_LABELS) as (keyof typeof PRIORITY_LABELS)[]).map(k => ({
      label: PRIORITY_LABELS[k], value: d.by_priority[k], color: colors[k] })) : [];
  });
  progressBars = computed(() => (this.data()?.progress_by_project ?? []).map(p => ({
    label: p.title, value: p.progress, color: p.progress === 100 ? '#10b981' : '#6366f1' })));
  clientBars = computed(() => (this.data()?.by_client ?? []).map(c => ({ label: c.name, value: c.total })));

  ngOnInit() {
    this.api.getDashboard().subscribe(d => this.data.set(d));
    this.api.getProjects().subscribe(ps => this.urgent.set(
      ps.filter(p => p.status !== 'FINALIZADO' && (p.is_overdue || (p.days_remaining ?? 99) <= 7 || (p.late_deliverables ?? 0) > 0))));
    this.notif.refresh();
  }
}
