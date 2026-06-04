import { describe, expect, it } from 'vitest';
import { OrderContext } from './order-states';

describe('OrderContext (State)', () => {
  it('starts in the cart state', () => {
    expect(new OrderContext().state()).toBe('carrito');
  });

  it('delegates to the active state: pay moves carrito → pagado', () => {
    const ctx = new OrderContext();
    ctx.dispatch('pay');
    expect(ctx.state()).toBe('pagado');
  });

  it('ignores actions not allowed in the current state', () => {
    const ctx = new OrderContext();
    ctx.dispatch('ship'); // not a valid transition from "carrito"
    expect(ctx.state()).toBe('carrito');
  });

  it('walks the happy path to entregado', () => {
    const ctx = new OrderContext();
    ctx.dispatch('pay');
    ctx.dispatch('prepare');
    ctx.dispatch('ship');
    ctx.dispatch('deliver');
    expect(ctx.state()).toBe('entregado');
    expect(ctx.current().transitions).toHaveLength(0); // terminal state
  });

  it('reset returns to carrito', () => {
    const ctx = new OrderContext();
    ctx.dispatch('pay');
    ctx.reset();
    expect(ctx.state()).toBe('carrito');
  });
});
