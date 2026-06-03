/**
 * DECORATOR — envuelve un objeto para añadirle responsabilidades
 * dinámicamente, sin modificar su clase ni crear una subclase por cada
 * combinación posible. Cada decorador implementa la MISMA interfaz que
 * envuelve y delega en el objeto interior, sumando su parte.
 */
export interface Beverage {
  description(): string;
  cost(): number;
}

/** Componente base concreto. */
export class Espresso implements Beverage {
  description(): string {
    return 'Espresso';
  }
  cost(): number {
    return 1.8;
  }
}

/** Decorador base: guarda el objeto envuelto y delega en él. */
abstract class AddOnDecorator implements Beverage {
  constructor(protected readonly inner: Beverage) {}
  abstract description(): string;
  abstract cost(): number;
}

export class Milk extends AddOnDecorator {
  description(): string {
    return `${this.inner.description()} + leche`;
  }
  cost(): number {
    return this.inner.cost() + 0.4;
  }
}

export class Caramel extends AddOnDecorator {
  description(): string {
    return `${this.inner.description()} + caramelo`;
  }
  cost(): number {
    return this.inner.cost() + 0.6;
  }
}

export class WhippedCream extends AddOnDecorator {
  description(): string {
    return `${this.inner.description()} + nata`;
  }
  cost(): number {
    return this.inner.cost() + 0.7;
  }
}

export class ExtraShot extends AddOnDecorator {
  description(): string {
    return `${this.inner.description()} + extra shot`;
  }
  cost(): number {
    return this.inner.cost() + 0.9;
  }
}

export interface AddOnDef {
  readonly id: string;
  readonly label: string;
  readonly price: number;
  readonly wrap: (b: Beverage) => Beverage;
}

export const ADDONS: readonly AddOnDef[] = [
  { id: 'milk', label: '🥛 Leche', price: 0.4, wrap: (b) => new Milk(b) },
  { id: 'caramel', label: '🍯 Caramelo', price: 0.6, wrap: (b) => new Caramel(b) },
  { id: 'cream', label: '🍦 Nata', price: 0.7, wrap: (b) => new WhippedCream(b) },
  { id: 'shot', label: '☕ Extra shot', price: 0.9, wrap: (b) => new ExtraShot(b) },
];
