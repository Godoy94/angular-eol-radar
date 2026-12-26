import { Component, computed, input } from '@angular/core';
import { Cycle, STATUS_LABELS } from '../../models/eol.models';
import { formatDate, parseDate } from '../../utils/eol-utils';

interface TimelineRow {
  cycle: Cycle;
  x: number;
  supportWidth: number;
  maintWidth: number;
  openEnded: boolean;
}

const COLORS = { active: '#34d399', maintenance: '#fbbf24', eol: '#f87171', unknown: '#93a0c4' };

@Component({
  selector: 'app-cycle-timeline',
  template: `
    <figure class="timeline">
      <figcaption>{{ title() }}</figcaption>
      @if (rows().length === 0) {
        <p class="muted">Sem ciclos para exibir.</p>
      } @else {
        <svg
          [attr.viewBox]="'0 0 ' + width + ' ' + height()"
          role="img"
          [attr.aria-label]="title()"
          preserveAspectRatio="xMinYMin meet"
        >
          @for (tick of ticks(); track tick.year) {
            <line
              [attr.x1]="tick.x"
              [attr.x2]="tick.x"
              y1="18"
              [attr.y2]="height() - 4"
              class="grid"
            />
            <text [attr.x]="tick.x + 3" y="12" class="tick">{{ tick.year }}</text>
          }
          @if (todayX() !== null) {
            <line
              [attr.x1]="todayX()"
              [attr.x2]="todayX()"
              y1="18"
              [attr.y2]="height() - 4"
              class="today"
            />
            <text [attr.x]="todayX()! + 4" [attr.y]="height() - 8" class="today-label">hoje</text>
          }
          @for (row of rows(); track row.cycle.cycle; let i = $index) {
            <g [attr.transform]="'translate(0,' + (24 + i * rowHeight) + ')'">
              <title>
                {{ row.cycle.label }}: lançado em {{ formatDate(row.cycle.releaseDate) }},
                {{ statusLabels[row.cycle.status] }}
              </title>
              <text x="0" y="15" class="label">{{ row.cycle.label }}</text>
              @if (row.openEnded) {
                <rect
                  [attr.x]="row.x"
                  y="4"
                  [attr.width]="plotRight - row.x"
                  height="14"
                  rx="7"
                  [attr.fill]="COLORS[row.cycle.status]"
                  opacity="0.55"
                />
              } @else {
                <rect
                  [attr.x]="row.x"
                  y="4"
                  [attr.width]="row.supportWidth"
                  height="14"
                  rx="4"
                  [attr.fill]="COLORS.active"
                />
                @if (row.maintWidth > 0) {
                  <rect
                    [attr.x]="row.x + row.supportWidth"
                    y="4"
                    [attr.width]="row.maintWidth"
                    height="14"
                    rx="4"
                    [attr.fill]="COLORS.maintenance"
                  />
                }
              }
            </g>
          }
        </svg>
        <ul class="legend">
          <li><span class="dot" [style.background]="COLORS.active"></span> Suporte ativo</li>
          <li><span class="dot" [style.background]="COLORS.maintenance"></span> Manutenção</li>
          <li><span class="dot faded"></span> Sem fim de vida anunciado</li>
        </ul>
      }
    </figure>
  `,
  styles: `
    .timeline {
      margin: 0;
    }
    figcaption {
      font-weight: 700;
      margin-bottom: 8px;
    }
    svg {
      width: 100%;
      height: auto;
      display: block;
    }
    .grid {
      stroke: var(--border);
      stroke-dasharray: 3 4;
    }
    .tick,
    .today-label {
      fill: var(--muted);
      font-size: 11px;
    }
    .today {
      stroke: var(--accent);
      stroke-width: 1.5;
    }
    .today-label {
      fill: var(--accent);
    }
    .label {
      fill: var(--text);
      font-size: 12px;
      font-weight: 600;
    }
    .legend {
      list-style: none;
      display: flex;
      flex-wrap: wrap;
      gap: 14px;
      padding: 0;
      margin: 8px 0 0;
      color: var(--muted);
      font-size: 0.82rem;
    }
    .dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 5px;
    }
    .dot.faded {
      background: var(--muted);
      opacity: 0.55;
    }
    .muted {
      color: var(--muted);
    }
  `,
})
export class CycleTimelineComponent {
  readonly cycles = input.required<Cycle[]>();
  readonly title = input('Linha do tempo dos ciclos');
  readonly maxRows = input(12);

  readonly width = 760;
  readonly rowHeight = 26;
  readonly labelWidth = 110;
  readonly plotRight = 750;
  readonly COLORS = COLORS;
  readonly statusLabels = STATUS_LABELS;
  readonly formatDate = formatDate;

  private readonly shown = computed(() => this.cycles().slice(0, this.maxRows()));

  readonly height = computed(() => 24 + Math.max(this.shown().length, 1) * this.rowHeight + 14);

  private readonly range = computed(() => {
    const dates: number[] = [];
    for (const c of this.shown()) {
      const s = parseDate(c.releaseDate);
      const e = parseDate(c.eol);
      if (s) dates.push(s.getTime());
      if (e) dates.push(e.getTime());
    }
    dates.push(Date.now());
    const min = Math.min(...dates);
    const max = Math.max(...dates);
    const pad = Math.max((max - min) * 0.04, 86_400_000 * 60);
    return { min: min - pad, max: max + pad };
  });

  private xOf(time: number): number {
    const { min, max } = this.range();
    return this.labelWidth + ((time - min) / (max - min)) * (this.plotRight - this.labelWidth);
  }

  readonly rows = computed<TimelineRow[]>(() =>
    this.shown().map((cycle) => {
      const start = parseDate(cycle.releaseDate);
      const end = parseDate(cycle.eol);
      const supportEnd = parseDate(cycle.support);
      const x = start ? this.xOf(start.getTime()) : this.labelWidth;
      if (!end) {
        return { cycle, x, supportWidth: 0, maintWidth: 0, openEnded: true };
      }
      const endX = this.xOf(end.getTime());
      const supportX =
        supportEnd && supportEnd > (start ?? supportEnd) && supportEnd < end
          ? this.xOf(supportEnd.getTime())
          : endX;
      return {
        cycle,
        x,
        supportWidth: Math.max(supportX - x, 2),
        maintWidth: Math.max(endX - supportX, 0),
        openEnded: false,
      };
    }),
  );

  readonly ticks = computed(() => {
    const { min, max } = this.range();
    const startYear = new Date(min).getUTCFullYear();
    const endYear = new Date(max).getUTCFullYear();
    const span = endYear - startYear;
    const step = span > 16 ? 4 : span > 8 ? 2 : 1;
    const ticks: { year: number; x: number }[] = [];
    for (let y = startYear + 1; y <= endYear; y += step) {
      ticks.push({ year: y, x: this.xOf(Date.UTC(y, 0, 1)) });
    }
    return ticks.filter((t) => t.x <= this.plotRight - 20);
  });

  readonly todayX = computed(() => {
    const now = new Date();
    return this.xOf(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  });
}
