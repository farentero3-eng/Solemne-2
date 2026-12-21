import { Component, input } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  template: `
    <div class="progress" [attr.aria-label]="'Progreso ' + value() + '%'">
      <div class="progress-fill" [style.width.%]="value()"
           [class.done]="value() === 100" [class.low]="value() < 34"></div>
    </div>
    @if (showLabel()) { <small class="muted">{{ value() }}% entregado</small> }`,
  styles: [`
    :host { display: block; }
    .progress { height: 8px; background: var(--line); border-radius: 99px; overflow: hidden; margin-bottom: 4px; }
    .progress-fill { height: 100%; background: var(--primary); border-radius: 99px; transition: width .4s; }
    .progress-fill.done { background: var(--ok); }
    .progress-fill.low { background: var(--warn); }
  `],
})
export class ProgressBarComponent {
  value = input<number>(0);
  showLabel = input<boolean>(true);
}
