import { Component, input } from '@angular/core';

export interface BarItem { label: string; value: number; color?: string; }

/** Gráfico de barras horizontal reutilizable (sin dependencias externas). */
@Component({
  selector: 'app-bar-chart',
  standalone: true,
  template: `
    <div class="chart">
      @for (item of items(); track item.label) {
        <div class="row">
          <span class="lbl" [title]="item.label">{{ item.label }}</span>
          <div class="track">
            <div class="bar" [style.width.%]="pct(item.value)" [style.background]="item.color || 'var(--primary)'"></div>
          </div>
          <span class="val">{{ item.value }}{{ suffix() }}</span>
        </div>
      } @empty { <p class="muted">Sin datos</p> }
    </div>`,
  styles: [`
    .row { display: grid; grid-template-columns: minmax(80px, 38%) 1fr 48px; align-items: center; gap: 10px; margin: 10px 0; }
    .lbl { font-size: .85rem; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .track { background: var(--line); height: 14px; border-radius: 6px; overflow: hidden; }
    .bar { height: 100%; border-radius: 6px; transition: width .5s; }
    .val { font-size: .85rem; font-weight: 600; text-align: right; }
  `],
})
export class BarChartComponent {
  items = input<BarItem[]>([]);
  max = input<number | null>(null);
  suffix = input<string>('');
  pct(v: number) {
    const m = this.max() ?? Math.max(1, ...this.items().map(i => i.value));
    return (v / m) * 100;
  }
}
