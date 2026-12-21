import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-notification-panel',
  standalone: true,
  imports: [RouterLink],
  template: `
    <button class="bell" (click)="open.set(!open())" aria-label="Notificaciones">
      🔔 @if (svc.items().length) { <span class="count">{{ svc.items().length }}</span> }
    </button>
    @if (open()) {
      <div class="panel card">
        <h4>Notificaciones</h4>
        @for (n of svc.items(); track $index) {
          <a class="alert" [class]="'alert ' + n.type" [routerLink]="['/proyectos', n.project]" (click)="open.set(false)">
            {{ n.type === 'danger' ? '⚠️' : '⏰' }} {{ n.message }}
          </a>
        } @empty { <p class="muted">Sin alertas. Todo al día.</p> }
      </div>
    }`,
  styles: [`
    :host { position: relative; }
    .bell { background: rgba(255,255,255,.12); border: 0; color: #fff; font-size: 1.15rem; padding: 6px 12px; border-radius: 10px; cursor: pointer; position: relative; }
    .count { position: absolute; top: -6px; right: -6px; background: var(--danger); color: #fff; font-size: .7rem; border-radius: 99px; padding: 1px 6px; font-weight: 700; }
    .panel { position: absolute; right: 0; top: 46px; width: min(360px, 90vw); max-height: 420px; overflow: auto; z-index: 50; color: var(--text); }
    .panel h4 { margin: 0 0 10px; }
    .alert { display: block; margin-bottom: 8px; text-decoration: none; font-size: .88rem; }
  `],
})
export class NotificationPanelComponent {
  svc = inject(NotificationService);
  open = signal(false);
}
