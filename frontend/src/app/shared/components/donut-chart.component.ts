import { Component, computed, input } from '@angular/core';

export interface DonutSlice { label: string; value: number; color: string; }

/** Gráfico de dona SVG reutilizable. */
@Component({
  selector: 'app-donut-chart',
  standalone: true,
  template: `
    <div class="donut-wrap">
      <svg viewBox="0 0 42 42" class="donut" role="img" aria-label="Distribución">
        <circle cx="21" cy="21" r="15.915" fill="transparent" stroke="var(--line)" stroke-width="6"></circle>
        @for (s of segments(); track s.label) {
          <circle cx="21" cy="21" r="15.915" fill="transparent" [attr.stroke]="s.color" stroke-width="6"
                  [attr.stroke-dasharray]="s.pct + ' ' + (100 - s.pct)" [attr.stroke-dashoffset]="s.offset"></circle>
        }
        <text x="21" y="22" text-anchor="middle" class="center">{{ centerText() || total() }}</text>
        <text x="21" y="27" text-anchor="middle" class="sub">{{ centerLabel() }}</text>
      </svg>
      <ul class="legend">
        @for (s of slices(); track s.label) {
          <li><i [style.background]="s.color"></i>{{ s.label }} <b>{{ s.value }}</b></li>
        }
      </ul>
    </div>`,
  styles: [`
    .donut-wrap { display: flex; align-items: center; gap: 20px; flex-wrap: wrap; justify-content: center; }
    .donut { width: 160px; height: 160px; transform: rotate(-90deg); }
    .donut text { transform: rotate(90deg); transform-origin: 21px 21px; fill: var(--text); }
    .center { font-size: 7px; font-weight: 700; }
    .sub { font-size: 3px; fill: var(--muted) !important; }
    .legend { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: .9rem; }
    .legend i { display: inline-block; width: 12px; height: 12px; border-radius: 3px; margin-right: 8px; vertical-align: -1px; }
    .legend b { margin-left: 6px; }
  `],
})
export class DonutChartComponent {
  slices = input<DonutSlice[]>([]);
  centerText = input<string>('');
  centerLabel = input<string>('');
  total = computed(() => this.slices().reduce((a, s) => a + s.value, 0));
  segments = computed(() => {
    const t = this.total() || 1;
    let acc = 0;
    return this.slices().map(s => {
      const pct = (s.value / t) * 100;
      const seg = { ...s, pct, offset: -acc };
      acc += pct;
      return seg;
    });
  });
}
