import { Injectable, inject, signal } from '@angular/core';
import { ApiService } from './api.service';
import { AppNotification } from '../models/models';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private api = inject(ApiService);
  readonly items = signal<AppNotification[]>([]);
  readonly toast = signal<{ text: string; type: 'ok' | 'error' } | null>(null);

  refresh() { this.api.getNotifications().subscribe(n => this.items.set(n)); }

  show(text: string, type: 'ok' | 'error' = 'ok') {
    this.toast.set({ text, type });
    setTimeout(() => this.toast.set(null), 3500);
  }

  errorText(err: any): string {
    const e = err?.error;
    if (!e) return 'Error de conexión con el servidor';
    if (typeof e === 'string') return e;
    if (e.detail) return e.detail;
    const first = Object.values(e)[0];
    return Array.isArray(first) ? String(first[0]) : String(first);
  }
}
