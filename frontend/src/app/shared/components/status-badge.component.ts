import { Component, input } from '@angular/core';
import { ProjectStatus, STATUS_LABELS } from '../../core/models/models';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `<span class="badge" [class]="'badge s-' + status()">{{ labels[status()] }}</span>`,
})
export class StatusBadgeComponent {
  status = input.required<ProjectStatus>();
  labels = STATUS_LABELS;
}
