import { Injectable, signal, computed } from '@angular/core';

/**
 * SINGLETON EN ANGULAR — `providedIn: 'root'` hace que Angular cree UNA sola
 * instancia por inyector raíz de la aplicación. Cualquier componente que la
 * inyecte desde ese árbol comparte el mismo estado.
 */
@Injectable({ providedIn: 'root' })
export class CartStore {
  /** ID único por instancia: si es el mismo en todos lados, es un singleton. */
  readonly instanceId = Math.random().toString(36).slice(2, 8);

  private readonly _items = signal<string[]>([]);

  readonly items = this._items.asReadonly();
  readonly count = computed(() => this._items().length);

  add(product: string): void {
    this._items.update((items) => [...items, product]);
  }

  clear(): void {
    this._items.set([]);
  }
}
