import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Project, ProjectStatus, STATUS_LABELS } from '../../../core/models/models';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';
import { DonutChartComponent } from '../../../shared/components/donut-chart.component';
import { DeliverableFormComponent } from '../deliverable-form/deliverable-form.component';
import { CommentListComponent } from '../comment-list/comment-list.component';

@Component({
  selector: 'app-project-detail',
  standalone: true,
  imports: [RouterLink, DatePipe, DecimalPipe, StatusBadgeComponent, PriorityBadgeComponent, ProgressBarComponent,
            DonutChartComponent, DeliverableFormComponent, CommentListComponent],
  templateUrl: './project-detail.component.html',
})
export class ProjectDetailComponent implements OnInit {
  private api = inject(ApiService);
  private notif = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  project = signal<Project | null>(null);
  showForm = signal(false);
  labels = STATUS_LABELS;

  ngOnInit() { this.load(); }

  load() {
    const id = +this.route.snapshot.paramMap.get('id')!;
    this.api.getProject(id).subscribe({
      next: p => this.project.set(p),
      error: () => { this.notif.show('Proyecto no encontrado', 'error'); this.router.navigate(['/proyectos']); },
    });
    this.notif.refresh();
  }

  slices(p: Project) {
    const total = p.deliverables?.length ?? 0;
    const done = p.deliverables?.filter(d => d.delivered).length ?? 0;
    return [
      { label: 'Entregados', value: done, color: '#10b981' },
      { label: 'Pendientes', value: total - done, color: '#cbd5e1' },
    ];
  }

  changeStatus(s: ProjectStatus) {
    const p = this.project()!;
    this.api.changeStatus(p.id!, s).subscribe({
      next: np => { this.project.set(np); this.notif.show(`Estado cambiado a ${STATUS_LABELS[s]}`); this.notif.refresh(); },
      error: e => this.notif.show(this.notif.errorText(e), 'error'),
    });
  }

  toggle(id: number) {
    this.api.toggleDeliverable(id).subscribe({ next: () => this.load(), error: e => this.notif.show(this.notif.errorText(e), 'error') });
  }

  removeDeliverable(id: number) {
    if (!confirm('¿Eliminar este entregable?')) return;
    this.api.deleteDeliverable(id).subscribe(() => { this.notif.show('Entregable eliminado'); this.load(); });
  }

  remove() {
    if (!confirm('¿Eliminar este proyecto y todos sus entregables?')) return;
    this.api.deleteProject(this.project()!.id!).subscribe(() => {
      this.notif.show('Proyecto eliminado'); this.router.navigate(['/proyectos']);
    });
  }
}
