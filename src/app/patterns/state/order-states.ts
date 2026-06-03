/**
 * STATE — permite que un objeto altere su comportamiento cuando cambia su
 * estado interno; parece que cambiara de clase. Cada estado define qué
 * acciones son válidas y a qué estado se transita, eliminando los grandes
 * if/switch repartidos por el código.
 */
export type OrderState =
  | 'carrito'
  | 'pagado'
  | 'preparando'
  | 'enviado'
  | 'entregado'
  | 'cancelado';

export interface Transition {
  readonly label: string;
  /** Clave estable de la acción (para i18n), p. ej. 'pay', 'ship'. */
  readonly key: string;
  readonly to: OrderState;
}

export interface StateDef {
  readonly label: string;
  readonly icon: string;
  readonly color: string;
  readonly description: string;
  /** Acciones permitidas DESDE este estado. Un estado terminal no tiene. */
  readonly transitions: readonly Transition[];
}

export const ORDER_FLOW: Record<OrderState, StateDef> = {
  carrito: {
    label: 'En el carrito',
    icon: '🛒',
    color: 'var(--text-dim)',
    description: 'El pedido se está montando. Puede pagarse o vaciarse.',
    transitions: [
      { label: 'Pagar', key: 'pay', to: 'pagado' },
      { label: 'Vaciar', key: 'empty', to: 'cancelado' },
    ],
  },
  pagado: {
    label: 'Pagado',
    icon: '💳',
    color: 'var(--accent)',
    description: 'El pago se confirmó. Aún puede reembolsarse.',
    transitions: [
      { label: 'Preparar', key: 'prepare', to: 'preparando' },
      { label: 'Reembolsar', key: 'refund', to: 'cancelado' },
    ],
  },
  preparando: {
    label: 'Preparando',
    icon: '📦',
    color: 'var(--accent-2)',
    description: 'El almacén está empaquetando el pedido.',
    transitions: [{ label: 'Enviar', key: 'ship', to: 'enviado' }],
  },
  enviado: {
    label: 'Enviado',
    icon: '🚚',
    color: '#e0a83a',
    description: 'En camino. Solo queda esperar la entrega.',
    transitions: [{ label: 'Marcar entregado', key: 'deliver', to: 'entregado' }],
  },
  entregado: {
    label: 'Entregado',
    icon: '✅',
    color: 'var(--good)',
    description: 'Estado final: el cliente recibió el pedido.',
    transitions: [],
  },
  cancelado: {
    label: 'Cancelado',
    icon: '✖️',
    color: 'var(--warn)',
    description: 'Estado final: el pedido se anuló.',
    transitions: [],
  },
};

/** Etapas del "camino feliz" para pintar la línea de progreso. */
export const ORDER_STAGES: readonly OrderState[] = [
  'carrito',
  'pagado',
  'preparando',
  'enviado',
  'entregado',
];
