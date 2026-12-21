export type ProjectStatus = 'PENDIENTE' | 'EN_PROGRESO' | 'FINALIZADO' | 'ATRASADO';
export type Priority = 'BAJA' | 'MEDIA' | 'ALTA';

export interface Client { id: number; name: string; email: string; company: string; }
export interface Freelancer { id: number; name: string; email: string; specialty: string; }

export interface Deliverable {
  id?: number; project: number; project_title?: string; title: string; description: string;
  due_date: string; file_name: string; delivered: boolean; delivered_at?: string | null; is_late?: boolean;
}

export interface Comment {
  id?: number; project: number; client: number; client_name?: string;
  text: string; rating: number | null; created_at?: string;
}

export interface Project {
  id?: number; title: string; description: string; client: number; client_name?: string;
  freelancer: number | null; freelancer_name?: string | null; tags?: number[];
  status?: ProjectStatus; status_display?: string; priority: Priority; priority_display?: string;
  start_date: string; due_date: string; budget: number;
  progress?: number; days_remaining?: number; is_overdue?: boolean; late_deliverables?: number;
  deliverables?: Deliverable[]; comments?: Comment[]; allowed_transitions?: ProjectStatus[];
}

export interface Dashboard {
  total_projects: number; by_status: Record<ProjectStatus, number>; by_priority: Record<Priority, number>;
  by_client: { name: string; total: number }[]; deliverables_total: number; deliverables_done: number;
  average_progress: number; progress_by_project: { title: string; progress: number }[];
}

export interface AppNotification { type: 'danger' | 'warning'; project: number; message: string; }

export const STATUS_LABELS: Record<ProjectStatus, string> = {
  PENDIENTE: 'Pendiente', EN_PROGRESO: 'En progreso', FINALIZADO: 'Finalizado', ATRASADO: 'Atrasado',
};
export const PRIORITY_LABELS: Record<Priority, string> = { BAJA: 'Baja', MEDIA: 'Media', ALTA: 'Alta' };
