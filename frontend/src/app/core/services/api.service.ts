import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AppNotification, Client, Comment, Dashboard, Deliverable, Freelancer, Project, ProjectStatus } from '../models/models';

export interface ProjectFilters { client?: string; status?: string; priority?: string; search?: string; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private url = environment.apiUrl;

  getProjects(f: ProjectFilters = {}): Observable<Project[]> {
    let params = new HttpParams();
    Object.entries(f).forEach(([k, v]) => { if (v) params = params.set(k, v); });
    return this.http.get<Project[]>(`${this.url}/projects/`, { params });
  }
  getProject(id: number) { return this.http.get<Project>(`${this.url}/projects/${id}/`); }
  createProject(p: Project) { return this.http.post<Project>(`${this.url}/projects/`, p); }
  updateProject(id: number, p: Project) { return this.http.put<Project>(`${this.url}/projects/${id}/`, p); }
  deleteProject(id: number) { return this.http.delete(`${this.url}/projects/${id}/`); }
  changeStatus(id: number, status: ProjectStatus) {
    return this.http.post<Project>(`${this.url}/projects/${id}/change-status/`, { status });
  }

  createDeliverable(d: Deliverable) { return this.http.post<Deliverable>(`${this.url}/deliverables/`, d); }
  toggleDeliverable(id: number) { return this.http.post<Deliverable>(`${this.url}/deliverables/${id}/toggle/`, {}); }
  deleteDeliverable(id: number) { return this.http.delete(`${this.url}/deliverables/${id}/`); }

  createComment(c: Comment) { return this.http.post<Comment>(`${this.url}/comments/`, c); }

  getClients() { return this.http.get<Client[]>(`${this.url}/clients/`); }
  getFreelancers() { return this.http.get<Freelancer[]>(`${this.url}/freelancers/`); }
  getDashboard() { return this.http.get<Dashboard>(`${this.url}/dashboard/`); }
  getNotifications() { return this.http.get<AppNotification[]>(`${this.url}/notifications/`); }
}
