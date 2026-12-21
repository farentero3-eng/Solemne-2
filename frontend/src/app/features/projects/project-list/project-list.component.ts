import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject, debounceTime } from 'rxjs';
import { ApiService, ProjectFilters } from '../../../core/services/api.service';
import { Client, Project, PRIORITY_LABELS, STATUS_LABELS } from '../../../core/models/models';
import { ProjectCardComponent } from '../project-card/project-card.component';
import { StatusBadgeComponent } from '../../../shared/components/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge.component';
import { ProgressBarComponent } from '../../../shared/components/progress-bar.component';

@Component({
  selector: 'app-project-list',
  standalone: true,
  imports: [FormsModule, RouterLink, DatePipe, ProjectCardComponent, StatusBadgeComponent, PriorityBadgeComponent, ProgressBarComponent],
  templateUrl: './project-list.component.html',
})
export class ProjectListComponent implements OnInit {
  private api = inject(ApiService);
  projects = signal<Project[]>([]);
  clients = signal<Client[]>([]);
  loading = signal(true);
  view = signal<'cards' | 'table'>('cards');
  filters: ProjectFilters = { client: '', status: '', priority: '', search: '' };
  statuses = Object.entries(STATUS_LABELS);
  priorities = Object.entries(PRIORITY_LABELS);
  private search$ = new Subject<void>();

  ngOnInit() {
    this.api.getClients().subscribe(c => this.clients.set(c));
    this.search$.pipe(debounceTime(300)).subscribe(() => this.load());
    this.load();
  }
  load() {
    this.loading.set(true);
    this.api.getProjects(this.filters).subscribe(p => { this.projects.set(p); this.loading.set(false); });
  }
  onSearch() { this.search$.next(); }
  quick(status: string) { this.filters.status = status; this.load(); }
  clear() { this.filters = { client: '', status: '', priority: '', search: '' }; this.load(); }
  count(status: string) { return this.projects().filter(p => p.status === status).length; }
}
