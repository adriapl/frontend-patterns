import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { PizzaBuilder, PizzaSize, Crust, ALL_TOPPINGS } from './pizza-builder';

@Component({
  selector: 'app-builder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, DecimalPipe, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🧱" name="Builder" category="Creacional" i18nKey="builder">

      <div demo>
        <div class="panel">
          <label>
            {{ 'builder.demo.size' | transloco }}
            <select (change)="setSize($event)">
              @for (s of sizes; track s) { <option [value]="s" [selected]="s === size()">{{ s }}</option> }
            </select>
          </label>
          <label>
            {{ 'builder.demo.crustLabel' | transloco }}
            <select (change)="setCrust($event)">
              @for (c of crusts; track c) { <option [value]="c" [selected]="c === crust()">{{ ('builder.demo.crust.' + c) | transloco }}</option> }
            </select>
          </label>
        </div>

        <div class="toppings">
          @for (t of allToppings; track t) {
            <button class="chip" [class.on]="toppings().includes(t)" (click)="toggle(t)">{{ t }}</button>
          }
        </div>

        <div class="result">
          <h4>🍕 {{ 'builder.demo.pizza' | transloco }} {{ pizza().size }} · {{ ('builder.demo.crust.' + pizza().crust) | transloco }}</h4>
          <p class="ings">{{ pizza().toppings.length ? pizza().toppings.join(' · ') : ('builder.demo.noExtras' | transloco) }}</p>
          <strong class="price">{{ pizza().price | number:'1.2-2' }} €</strong>
        </div>
      </div>

      <div code>
        <app-code-block title="pizza-builder.ts" [code]="builderCode" />
        <app-code-block [title]="'builder.demo.chainTitle' | transloco" [code]="chainCode()" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .panel { display: flex; gap: 1.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    label { display: flex; flex-direction: column; gap: 0.35rem; font-size: 0.85rem; color: var(--text-dim); }
    .toppings { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.2rem; }
    .chip { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 20px; padding: 0.35rem 0.8rem; color: var(--text-dim); cursor: pointer; font-size: 0.85rem; }
    .chip.on { background: var(--accent); border-color: var(--accent); color: #061018; }
    .result { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 1.2rem; max-width: 360px; }
    .result h4 { margin: 0 0 0.4rem; }
    .ings { color: var(--text-dim); font-size: 0.88rem; margin: 0 0 0.7rem; }
    .price { color: var(--good); font-size: 1.7rem; }
  `],
})
export default class Builder {
  protected readonly sizes: PizzaSize[] = ['S', 'M', 'L'];
  protected readonly crusts: Crust[] = ['fina', 'gruesa', 'rellena'];
  protected readonly allToppings = ALL_TOPPINGS;

  protected readonly size = signal<PizzaSize>('M');
  protected readonly crust = signal<Crust>('fina');
  protected readonly toppings = signal<string[]>([]);

  // El producto se reconstruye con el builder cada vez que cambia una opción.
  protected readonly pizza = computed(() => {
    const b = new PizzaBuilder().size(this.size()).crust(this.crust());
    for (const t of this.toppings()) b.addTopping(t);
    return b.build();
  });

  // Cadena fluida equivalente a la selección actual (didáctico).
  protected readonly chainCode = computed(() => {
    const lines = [
      `const pizza = new PizzaBuilder()`,
      `  .size('${this.size()}')`,
      `  .crust('${this.crust()}')`,
      ...this.toppings().map((t) => `  .addTopping('${t}')`),
      `  .build();`,
      ``,
      `// → ${this.pizza().price.toFixed(2)} €`,
    ];
    return lines.join('\n');
  });

  protected setSize(e: Event): void {
    this.size.set((e.target as HTMLSelectElement).value as PizzaSize);
  }
  protected setCrust(e: Event): void {
    this.crust.set((e.target as HTMLSelectElement).value as Crust);
  }
  protected toggle(t: string): void {
    this.toppings.update((list) => (list.includes(t) ? list.filter((x) => x !== t) : [...list, t]));
  }

  protected readonly builderCode = `class PizzaBuilder {
  private _size = 'M'; private _crust = 'fina'; private _toppings = [];

  size(s)        { this._size = s; return this; }      // ← devuelve this
  crust(c)       { this._crust = c; return this; }      //   para encadenar
  addTopping(t)  { this._toppings.push(t); return this; }

  build(): Pizza {                                       // paso final: ensambla
    return { size: this._size, crust: this._crust,
             toppings: [...this._toppings], price: this.calc() };
  }
}`;
}
