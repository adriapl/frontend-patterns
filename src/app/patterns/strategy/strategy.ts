import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { STRATEGIES, DiscountStrategy } from './discount-strategies';

@Component({
  selector: 'app-strategy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, DecimalPipe, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🎯" name="Strategy" category="De comportamiento" i18nKey="strategy">

      <div demo>
        <div class="panel">
          <label>
            {{ 'strategy.demo.subtotal' | transloco }}
            <input type="number" [value]="subtotal()" (input)="setSubtotal($event)" min="0" />
          </label>

          <label>
            {{ 'strategy.demo.strategyLabel' | transloco }}
            <select (change)="setStrategy($event)">
              @for (s of strategies; track s.id) {
                <option [value]="s.id" [selected]="s.id === selected().id">{{ ('strategy.opt.' + s.id) | transloco }}</option>
              }
            </select>
          </label>
        </div>

        <div class="result">
          <div><span>{{ 'strategy.demo.subtotalRow' | transloco }}</span><strong>{{ subtotal() | number:'1.2-2' }} €</strong></div>
          <div class="arrow">↓ {{ ('strategy.opt.' + selected().id) | transloco }}</div>
          <div class="total"><span>{{ 'strategy.demo.totalRow' | transloco }}</span><strong>{{ total() | number:'1.2-2' }} €</strong></div>
          @if (saved() > 0) {
            <p class="saved">{{ 'strategy.demo.saves' | transloco }} {{ saved() | number:'1.2-2' }} €</p>
          }
        </div>
      </div>

      <div code>
        <app-code-block title="discount-strategies.ts" [code]="strategiesCode" />
        <app-code-block [title]="'strategy.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .panel { display: flex; gap: 1.5rem; flex-wrap: wrap; margin-bottom: 1.5rem; }
    label { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.85rem; color: var(--text-dim); }
    .result { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 1.2rem; max-width: 340px; }
    .result > div { display: flex; justify-content: space-between; align-items: baseline; }
    .result strong { font-size: 1.2rem; }
    .arrow { color: var(--accent-2); font-size: 0.85rem; margin: 0.4rem 0; justify-content: center !important; }
    .total strong { color: var(--good); font-size: 1.6rem; }
    .saved { color: var(--good); font-size: 0.85rem; margin: 0.6rem 0 0; text-align: right; }
    input { width: 120px; }
  `],
})
export default class Strategy {
  protected readonly strategies = STRATEGIES;
  protected readonly subtotal = signal(120);
  protected readonly selected = signal<DiscountStrategy>(STRATEGIES[0]);

  // El componente solo llama a apply(): no sabe QUÉ algoritmo es.
  protected readonly total = computed(() => this.selected().apply(this.subtotal()));
  protected readonly saved = computed(() => this.subtotal() - this.total());

  protected setSubtotal(e: Event): void {
    this.subtotal.set(Number((e.target as HTMLInputElement).value) || 0);
  }
  protected setStrategy(e: Event): void {
    const id = (e.target as HTMLSelectElement).value;
    const s = STRATEGIES.find((x) => x.id === id);
    if (s) this.selected.set(s);
  }

  protected readonly strategiesCode = `export interface DiscountStrategy {
  apply(subtotal: number): number;
}

export const percentageDiscount = (pct: number): DiscountStrategy => ({
  apply: s => s * (1 - pct / 100),
});

export const bulkDiscount: DiscountStrategy = {
  apply: s => s >= 200 ? s * 0.8 : s >= 100 ? s * 0.9 : s,
};`;

  protected readonly usageCode = `selected = signal<DiscountStrategy>(noDiscount);

// El total no sabe qué algoritmo corre: solo invoca la interfaz.
total = computed(() => this.selected().apply(this.subtotal()));

// Cambiar de estrategia = asignar otro objeto. Cero if/else.
this.selected.set(bulkDiscount);`;
}
