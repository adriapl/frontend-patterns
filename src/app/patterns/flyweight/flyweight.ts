import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { MarkerTypeFactory, MapMarker, buildMarkers } from './flyweight-markers';

@Component({
  selector: 'app-flyweight',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🪶" name="Flyweight" category="Estructural" i18nKey="flyweight">

      <div demo>
        <div class="toolbar">
          <label>
            {{ 'flyweight.demo.count' | transloco }}
            <input type="range" min="10" max="200" step="10" [value]="count()" (input)="setCount($event)" />
            <strong>{{ count() }}</strong>
          </label>
          <button (click)="generate()">{{ 'flyweight.demo.generate' | transloco }}</button>
        </div>

        <div class="stats">
          <div class="stat">
            <span class="num">{{ markers().length }}</span>
            <span class="cap">{{ 'flyweight.demo.total' | transloco }}</span>
          </div>
          <div class="stat accent">
            <span class="num">{{ poolSize() }}</span>
            <span class="cap">{{ 'flyweight.demo.flyweights' | transloco }}</span>
          </div>
          <div class="stat good">
            <span class="num">{{ savings() }}%</span>
            <span class="cap">{{ 'flyweight.demo.savings' | transloco }}</span>
          </div>
        </div>

        <div class="map">
          @for (m of markers(); track m.id) {
            <div class="marker" [title]="markerTitle(m)"
              [style.left.%]="m.x" [style.top.%]="m.y"
              [style.background]="m.type.color">
              {{ m.type.icon }}
            </div>
          }
        </div>

        <div class="legend">
          @for (t of types(); track t.category) {
              <span class="tag" [style.background]="t.color + '22'" [style.color]="t.color"
                [style.border-color]="t.color">
              {{ t.icon }} {{ categoryName(t.category) }}
            </span>
          }
        </div>

        <p class="hint" [innerHTML]="'flyweight.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="flyweight-markers.ts" [code]="fwCode" />
        <app-code-block [title]="'flyweight.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .toolbar { display: flex; gap: 1.5rem; align-items: center; flex-wrap: wrap; margin-bottom: 1rem; }
    label { display: flex; align-items: center; gap: 0.6rem; font-size: 0.85rem; color: var(--text-dim); }
    input[type=range] { width: 120px; }
    button { padding: 0.35rem 1rem; border: 1px solid var(--accent); border-radius: 6px; background: var(--accent); color: #fff; cursor: pointer; }
    .stats { display: flex; gap: 1rem; margin-bottom: 1rem; flex-wrap: wrap; }
    .stat { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.7rem 1.2rem; display: flex; flex-direction: column; align-items: center; min-width: 90px; }
    .stat.accent .num { color: var(--accent); }
    .stat.good .num { color: var(--good); }
    .num { font-size: 1.8rem; font-weight: 700; line-height: 1; }
    .cap { font-size: 0.72rem; color: var(--text-dim); margin-top: 0.2rem; }
    .map { position: relative; width: 100%; height: 280px; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; overflow: hidden; margin-bottom: 0.75rem; }
    .marker { position: absolute; width: 28px; height: 28px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.85rem; cursor: default; transform: translate(-50%, -50%); opacity: 0.9; }
    .legend { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .tag { font-size: 0.78rem; padding: 0.2rem 0.6rem; border-radius: 20px; border: 1px solid; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class FlyweightPage {
  private readonly factory = new MarkerTypeFactory();
  private readonly t = inject(TranslocoService);

  protected readonly count   = signal(50);
  protected readonly markers = signal<MapMarker[]>([]);
  protected readonly poolSize = signal(0);

  protected readonly types = computed(() => this.factory.types);
  protected readonly savings = computed(() => {
    const t = this.markers().length;
    const p = this.poolSize();
    return t === 0 ? 0 : Math.round((1 - p / t) * 100);
  });

  constructor() { this.generate(); }

  protected setCount(e: Event): void {
    this.count.set(Number((e.target as HTMLInputElement).value));
  }

  protected generate(): void {
    this.markers.set(buildMarkers(this.factory, this.count()));
    this.poolSize.set(this.factory.poolSize);
  }

  protected categoryName(category: string): string {
    return this.t.translate('flyweight.demo.category.' + category);
  }

  protected markerTitle(marker: MapMarker): string {
    return marker.type.draw({
      x: marker.x,
      y: marker.y,
      label: this.categoryName(marker.type.category),
    });
  }

  protected readonly fwCode = `interface MarkerType {           // Flyweight — intrinsic state
  readonly category: string;
  readonly color: string;
  readonly icon: string;
  draw(x: number, y: number): void;  // receives extrinsic state
}

class MarkerTypeFactory {        // Flyweight factory
  private pool = new Map<string, MarkerType>();

  get(category: string): MarkerType {
    if (!this.pool.has(category)) {
      this.pool.set(category, createStyle(category));
    }
    return this.pool.get(category)!;  // reuse existing object
  }
}

interface MapMarker {            // Context — extrinsic state
  readonly x: number;
  readonly y: number;
  readonly label: string;
  readonly type: MarkerType;     // shared flyweight reference
}`;

  protected readonly useCode = `const factory = new MarkerTypeFactory();

// 200 markers — but only 5 MarkerType objects in the pool.
const markers = buildMarkers(factory, 200);

console.log(markers.length);       // 200
console.log(factory.poolSize);     // 5

// All "restaurant" markers share the exact same object:
markers[0].type === markers[5].type  // true (same reference)`;
}
