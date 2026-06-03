import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { Espresso, Beverage, ADDONS } from './coffee-decorators';

@Component({
  selector: 'app-decorator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, DecimalPipe, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🎁" name="Decorator" category="Estructural" i18nKey="decorator">

      <div demo>
        <p class="hint" [innerHTML]="'decorator.demo.hint' | transloco"></p>
        <div class="addons">
          @for (a of addons; track a.id) {
            <button class="chip" [class.on]="active().has(a.id)" (click)="toggle(a.id)">
              {{ ('decorator.demo.addon.' + a.id) | transloco }} <small>+{{ a.price | number:'1.2-2' }}€</small>
            </button>
          }
        </div>

        <div class="cup">
          <span class="emoji">☕</span>
          <div>
            <strong>{{ beverage().description() }}</strong>
            <span class="price">{{ beverage().cost() | number:'1.2-2' }} €</span>
          </div>
        </div>
      </div>

      <div code>
        <app-code-block title="coffee-decorators.ts" [code]="decoratorCode" />
        <app-code-block [title]="'decorator.demo.wrapTitle' | transloco" [code]="wrapCode()" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    code { background: var(--bg-elev-2); padding: 0.1rem 0.35rem; border-radius: 5px; font-family: var(--mono); font-size: 0.85em; }
    .addons { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.3rem; }
    .chip { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 20px; padding: 0.4rem 0.85rem; color: var(--text-dim); cursor: pointer; font-size: 0.85rem; }
    .chip small { opacity: 0.7; }
    .chip.on { background: var(--accent-2); border-color: var(--accent-2); color: #061018; }
    .cup { display: flex; align-items: center; gap: 1rem; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 12px; padding: 1.2rem 1.4rem; max-width: 420px; }
    .cup .emoji { font-size: 2.4rem; }
    .cup div { display: flex; flex-direction: column; gap: 0.3rem; }
    .cup strong { font-size: 1rem; }
    .price { color: var(--good); font-size: 1.5rem; font-weight: 700; }
  `],
})
export default class Decorator {
  protected readonly addons = ADDONS;
  protected readonly active = signal<Set<string>>(new Set());

  // Se parte de la bebida base y se van envolviendo los extras activos.
  protected readonly beverage = computed<Beverage>(() => {
    let drink: Beverage = new Espresso();
    for (const a of this.addons) {
      if (this.active().has(a.id)) drink = a.wrap(drink); // ← envuelve
    }
    return drink;
  });

  protected readonly wrapCode = computed(() => {
    const ids = this.addons.filter((a) => this.active().has(a.id));
    const lines = ['let drink: Beverage = new Espresso();'];
    for (const a of ids) {
      const ctor = a.wrap(new Espresso()).constructor.name;
      lines.push(`drink = new ${ctor}(drink);   // ${a.label.replace(/^[^ ]+ /, '')}`);
    }
    lines.push('');
    lines.push(`// drink.cost() === ${this.beverage().cost().toFixed(2)}`);
    return lines.join('\n');
  });

  protected toggle(id: string): void {
    this.active.update((set) => {
      const next = new Set(set);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  protected readonly decoratorCode = `interface Beverage { description(): string; cost(): number; }

class Espresso implements Beverage {        // componente base
  description() { return 'Espresso'; }
  cost() { return 1.8; }
}

abstract class AddOn implements Beverage {  // decorador base
  constructor(protected inner: Beverage) {} // guarda lo que envuelve
}

class Milk extends AddOn {
  description() { return this.inner.description() + ' + leche'; }
  cost() { return this.inner.cost() + 0.4; } // delega y suma su parte
}`;
}
