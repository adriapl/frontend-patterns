import { computed, signal } from '@angular/core';

/**
 * STATE — el contexto conserva una referencia al estado activo y delega en ese
 * objeto las acciones dependientes del estado. Cada estado concreto decide qué
 * transiciones acepta, evitando if/switch repartidos por la UI.
 */
export type OrderState =
  | 'carrito'
  | 'pagado'
  | 'preparando'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export type OrderAction = 'pay' | 'empty' | 'prepare' | 'refund' | 'ship' | 'deliver';

export interface Transition {
  readonly label: string;
  /** Clave estable de la acción (para i18n), p. ej. 'pay', 'ship'. */
  readonly key: OrderAction;
  readonly to: OrderState;
}

export interface StateDef {
  readonly id: OrderState;
  readonly label: string;
  readonly icon: string;
  readonly color: string;
  readonly description: string;
  /** Acciones permitidas DESDE este estado. Un estado terminal no tiene. */
  readonly transitions: readonly Transition[];
  handle(context: OrderContext, action: OrderAction): void;
}

abstract class OrderStateBase implements StateDef {
  abstract readonly id: OrderState;
  abstract readonly label: string;
  abstract readonly icon: string;
  abstract readonly color: string;
  abstract readonly description: string;
  abstract readonly transitions: readonly Transition[];

  handle(context: OrderContext, action: OrderAction): void {
    const transition = this.transitions.find((t) => t.key === action);
    if (transition) {
      context.changeState(transition.to);
    }
  }
}

class CartState extends OrderStateBase {
  readonly id = 'carrito';
  readonly label = 'En el carrito';
  readonly icon = '🛒';
  readonly color = 'var(--text-dim)';
  readonly description = 'El pedido se está montando. Puede pagarse o vaciarse.';
  readonly transitions = [
    { label: 'Pagar', key: 'pay', to: 'pagado' },
    { label: 'Vaciar', key: 'empty', to: 'cancelado' },
  ] satisfies readonly Transition[];
}

class PaidState extends OrderStateBase {
  readonly id = 'pagado';
  readonly label = 'Pagado';
  readonly icon = '💳';
  readonly color = 'var(--accent)';
  readonly description = 'El pago se confirmó. Aún puede reembolsarse.';
  readonly transitions = [
    { label: 'Preparar', key: 'prepare', to: 'preparando' },
    { label: 'Reembolsar', key: 'refund', to: 'cancelado' },
  ] satisfies readonly Transition[];
}

class PreparingState extends OrderStateBase {
  readonly id = 'preparando';
  readonly label = 'Preparando';
  readonly icon = '📦';
  readonly color = 'var(--accent-2)';
  readonly description = 'El almacén está empaquetando el pedido.';
  readonly transitions = [
    { label: 'Enviar', key: 'ship', to: 'enviado' },
  ] satisfies readonly Transition[];
}

class ShippedState extends OrderStateBase {
  readonly id = 'enviado';
  readonly label = 'Enviado';
  readonly icon = '🚚';
  readonly color = '#e0a83a';
  readonly description = 'En camino. Solo queda esperar la entrega.';
  readonly transitions = [
    { label: 'Marcar entregado', key: 'deliver', to: 'entregado' },
  ] satisfies readonly Transition[];
}

class DeliveredState extends OrderStateBase {
  readonly id = 'entregado';
  readonly label = 'Entregado';
  readonly icon = '✅';
  readonly color = 'var(--good)';
  readonly description = 'Estado final: el cliente recibió el pedido.';
  readonly transitions = [] satisfies readonly Transition[];
}

class CancelledState extends OrderStateBase {
  readonly id = 'cancelado';
  readonly label = 'Cancelado';
  readonly icon = '✖️';
  readonly color = 'var(--warn)';
  readonly description = 'Estado final: el pedido se anuló.';
  readonly transitions = [] satisfies readonly Transition[];
}

export const ORDER_FLOW: Record<OrderState, StateDef> = {
  carrito: new CartState(),
  pagado: new PaidState(),
  preparando: new PreparingState(),
  enviado: new ShippedState(),
  entregado: new DeliveredState(),
  cancelado: new CancelledState(),
};

export class OrderContext {
  private readonly _state = signal<OrderState>('carrito');

  readonly state = this._state.asReadonly();
  readonly current = computed(() => ORDER_FLOW[this._state()]);

  dispatch(action: OrderAction): void {
    this.current().handle(this, action);
  }

  changeState(next: OrderState): void {
    this._state.set(next);
  }

  reset(): void {
    this.changeState('carrito');
  }
}

/** Etapas del "camino feliz" para pintar la línea de progreso. */
export const ORDER_STAGES: readonly OrderState[] = [
  'carrito',
  'pagado',
  'preparando',
  'enviado',
  'entregado',
];
