import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { TranslocoPipe } from '@jsverse/transloco';
import { CartStore } from './cart-store';

/** Widget A: añade productos al carrito. */
@Component({
  selector: 'app-cart-adder',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    <div class="widget">
      <h4>
        {{ 'singleton.demo.catalog' | transloco }}
        <small>{{ 'singleton.demo.instance' | transloco }}{{ store.instanceId }}</small>
      </h4>
      <div class="row">
        @for (p of products; track p) {
          <button class="btn" (click)="store.add(p)">+ {{ p }}</button>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .widget {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 1rem;
      }
      h4 {
        margin: 0 0 0.7rem;
      }
      small {
        color: var(--text-dim);
        font-weight: 400;
        font-family: var(--mono);
        font-size: 0.7rem;
      }
      .row {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
      }
    `,
  ],
})
class CartAdder {
  protected readonly store = inject(CartStore);
  protected readonly products = ['☕ Café', '🍰 Tarta', '🥐 Cruasán'];
}

/** Widget B: muestra el carrito. Es OTRO componente, pero ve el mismo estado. */
@Component({
  selector: 'app-cart-viewer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    <div class="widget">
      <h4>
        🧾 {{ 'singleton.demo.cart' | transloco }} ({{ store.count() }})
        <small>{{ 'singleton.demo.instance' | transloco }}{{ store.instanceId }}</small>
      </h4>
      @if (store.count() === 0) {
        <p class="empty">{{ 'singleton.demo.empty' | transloco }}</p>
      } @else {
        <ul>
          @for (item of store.items(); track $index) {
            <li>{{ item }}</li>
          }
        </ul>
        <button class="btn" (click)="store.clear()">{{ 'singleton.demo.clear' | transloco }}</button>
      }
    </div>
  `,
  styles: [
    `
      .widget {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-radius: 10px;
        padding: 1rem;
      }
      h4 {
        margin: 0 0 0.7rem;
      }
      small {
        color: var(--text-dim);
        font-weight: 400;
        font-family: var(--mono);
        font-size: 0.7rem;
      }
      .empty {
        color: var(--text-dim);
        font-size: 0.9rem;
      }
      ul {
        margin: 0 0 0.7rem;
        padding-left: 1.1rem;
      }
    `,
  ],
})
class CartViewer {
  protected readonly store = inject(CartStore);
}

@Component({
  selector: 'app-singleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, CartAdder, CartViewer, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🔂"
      name="Singleton"
      category="Creacional"
      i18nKey="singleton"
    >
      <div demo>
        <p class="hint" [innerHTML]="'singleton.demo.hint' | transloco"></p>
        <div class="duo">
          <app-cart-adder />
          <app-cart-viewer />
        </div>
      </div>

      <div code>
        <app-code-block title="cart-store.ts" [code]="serviceCode" />
        <app-code-block [title]="'singleton.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [
    `
      .hint {
        color: var(--text-dim);
        font-size: 0.9rem;
      }
      code {
        background: var(--bg-elev-2);
        padding: 0.1rem 0.35rem;
        border-radius: 5px;
        font-family: var(--mono);
        font-size: 0.85em;
      }
      .duo {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
      }
      @media (max-width: 640px) {
        .duo {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
})
export default class Singleton {
  protected readonly serviceCode = `@Injectable({ providedIn: 'root' })
export class CartStore {
  private readonly _items = signal<string[]>([]);
  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  add(product: string) {
    this._items.update(items => [...items, product]);
  }
  clear() { this._items.set([]); }
}`;

  protected readonly usageCode = `// Componente A
export class CartAdder {
  store = inject(CartStore);   // misma instancia ↓
}
// Componente B
export class CartViewer {
  store = inject(CartStore);   // misma instancia ↑
}
// Ambos leen y escriben el MISMO estado dentro del inyector raíz.`;
}
