import { Component, input } from '@angular/core';
import { Priority, PRIORITY_LABELS } from '../../core/models/models';

@Component({
  selector: 'app-priority-badge',
  standalone: true,
  template: `<span class="badge outline" [class]="'badge outline p-' + priority()">● {{ labels[priority()] }}</span>`,
})
export class PriorityBadgeComponent {
  priority = input.required<Priority>();
  labels = PRIORITY_LABELS;
}
