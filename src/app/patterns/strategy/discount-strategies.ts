/**
 * STRATEGY — cada algoritmo de descuento implementa la misma interfaz,
 * por lo que son intercambiables sin tocar el código que los usa.
 */
export interface DiscountStrategy {
  readonly id: string;
  readonly label: string;
  apply(subtotal: number): number; // devuelve el total con el descuento aplicado
}

export const noDiscount: DiscountStrategy = {
  id: 'none',
  label: 'Sin descuento',
  apply: (s) => s,
};

export const percentageDiscount = (percent: number): DiscountStrategy => ({
  id: `pct-${percent}`,
  label: `${percent}% de descuento`,
  apply: (s) => s * (1 - percent / 100),
});

export const fixedDiscount = (amount: number): DiscountStrategy => ({
  id: `fixed-${amount}`,
  label: `${amount}€ de descuento`,
  apply: (s) => Math.max(0, s - amount),
});

/** Descuento por volumen: cuanto más gastas, más % se aplica. */
export const bulkDiscount: DiscountStrategy = {
  id: 'bulk',
  label: 'Por volumen (escalonado)',
  apply: (s) => {
    if (s >= 200) return s * 0.8;
    if (s >= 100) return s * 0.9;
    if (s >= 50) return s * 0.95;
    return s;
  },
};

export const STRATEGIES: readonly DiscountStrategy[] = [
  noDiscount,
  percentageDiscount(10),
  percentageDiscount(25),
  fixedDiscount(15),
  bulkDiscount,
];
