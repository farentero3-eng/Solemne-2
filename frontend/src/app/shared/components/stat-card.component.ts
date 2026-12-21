import { Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  template: `
    <div class="card stat" [style.border-left-color]="color()">
      <span class="muted">{{ label() }}</span>
      <strong>{{ value() }}</strong>
      @if (hint()) { <small class="muted">{{ hint() }}</small> }
    </div>`,
  styles: [`
    .stat { border-left: 4px solid var(--primary); display: flex; flex-direction: column; gap: 4px; }
    strong { font-size: 1.9rem; line-height: 1.1; }
  `],
})
export class StatCardComponent {
  label = input.required<string>();
  value = input.required<string | number>();
  hint = input<string>('');
  color = input<string>('var(--primary)');
}
