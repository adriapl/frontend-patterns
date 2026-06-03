import { Injectable, signal, computed, inject } from '@angular/core';

/* ---- Subsistemas: cada uno con su propia responsabilidad ---- */

@Injectable({ providedIn: 'root' })
export class PricingService {
  readonly catalog = [
    { id: 'kbd', name: 'Teclado mecánico', price: 89 },
    { id: 'mse', name: 'Ratón ergonómico', price: 45 },
    { id: 'mon', name: 'Monitor 27"', price: 240 },
  ];
  priceOf(id: string): number {
    return this.catalog.find((p) => p.id === id)?.price ?? 0;
  }
}

@Injectable({ providedIn: 'root' })
export class ShippingService {
  /** Envío gratis a partir de 150€, si no 6,90€. */
  cost(subtotal: number): number {
    return subtotal >= 150 ? 0 : 6.9;
  }
}

@Injectable({ providedIn: 'root' })
export class TaxService {
  private readonly rate = 0.21; // IVA 21%
  taxFor(amount: number): number {
    return amount * this.rate;
  }
}

/* ---- FACADE: una sola puerta de entrada que orquesta los 3 subsistemas ---- */

@Injectable({ providedIn: 'root' })
export class CheckoutFacade {
  private readonly pricing = inject(PricingService);
  private readonly shipping = inject(ShippingService);
  private readonly tax = inject(TaxService);

  private readonly _cart = signal<Record<string, number>>({});

  readonly catalog = this.pricing.catalog;
  readonly cart = this._cart.asReadonly();

  readonly subtotal = computed(() =>
    Object.entries(this._cart()).reduce(
      (sum, [id, qty]) => sum + this.pricing.priceOf(id) * qty,
      0,
    ),
  );
  readonly shippingCost = computed(() => this.shipping.cost(this.subtotal()));
  readonly taxes = computed(() => this.tax.taxFor(this.subtotal()));
  readonly total = computed(() => this.subtotal() + this.shippingCost() + this.taxes());

  /** API simple para la UI: no necesita conocer pricing/shipping/tax. */
  addItem(id: string): void {
    this._cart.update((c) => ({ ...c, [id]: (c[id] ?? 0) + 1 }));
  }
  removeItem(id: string): void {
    this._cart.update((c) => {
      const next = { ...c };
      if (next[id] > 1) next[id]--;
      else delete next[id];
      return next;
    });
  }
  reset(): void {
    this._cart.set({});
  }
}
