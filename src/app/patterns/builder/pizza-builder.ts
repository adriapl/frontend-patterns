/**
 * BUILDER — construye un objeto complejo paso a paso mediante una API fluida.
 * Separa el "cómo se construye" del "qué resulta": el mismo proceso de
 * construcción puede producir configuraciones distintas, y evita
 * constructores con diez parámetros opcionales.
 */
export type PizzaSize = 'S' | 'M' | 'L';
export type Crust = 'fina' | 'gruesa' | 'rellena';

export interface Pizza {
  readonly size: PizzaSize;
  readonly crust: Crust;
  readonly toppings: readonly string[];
  readonly price: number;
}

const SIZE_PRICE: Record<PizzaSize, number> = { S: 6, M: 8, L: 10 };
const CRUST_PRICE: Record<Crust, number> = { fina: 0, gruesa: 1, rellena: 2.5 };
const TOPPING_PRICE = 1.2;

export class PizzaBuilder {
  private _size: PizzaSize = 'M';
  private _crust: Crust = 'fina';
  private readonly _toppings: string[] = [];

  // Cada paso devuelve `this` → se pueden encadenar: .size('L').crust('rellena')…
  size(s: PizzaSize): this {
    this._size = s;
    return this;
  }
  crust(c: Crust): this {
    this._crust = c;
    return this;
  }
  addTopping(t: string): this {
    this._toppings.push(t);
    return this;
  }

  /** El paso final ensambla y calcula el producto inmutable. */
  build(): Pizza {
    const price =
      SIZE_PRICE[this._size] +
      CRUST_PRICE[this._crust] +
      this._toppings.length * TOPPING_PRICE;
    return {
      size: this._size,
      crust: this._crust,
      toppings: [...this._toppings],
      price: Math.round(price * 100) / 100,
    };
  }
}

export const ALL_TOPPINGS = ['🍄 Champiñón', '🫑 Pimiento', '🧅 Cebolla', '🥓 Bacon', '🫒 Aceitunas', '🌶️ Jalapeño'] as const;
