/**
 * FACTORY METHOD — centraliza la creación de objetos en un único punto
 * que decide QUÉ producto concreto construir según un parámetro.
 * El cliente pide "una notificación" sin conocer las clases concretas
 * ni sus detalles de configuración.
 */
export type NotificationKind = 'success' | 'error' | 'warning' | 'info';

export interface AppNotification {
  readonly kind: NotificationKind;
  readonly icon: string;
  readonly color: string;
  readonly title: string;
  readonly message: string;
}

interface NotificationSpec {
  readonly icon: string;
  readonly color: string;
  readonly title: string;
}

/** Catálogo de "recetas": cada tipo sabe cómo se ve y qué título lleva. */
const SPECS: Record<NotificationKind, NotificationSpec> = {
  success: { icon: '✅', color: 'var(--good)', title: 'Éxito' },
  error: { icon: '⛔', color: 'var(--warn)', title: 'Error' },
  warning: { icon: '⚠️', color: '#e0a83a', title: 'Aviso' },
  info: { icon: 'ℹ️', color: 'var(--accent)', title: 'Información' },
};

/**
 * El factory: recibe un tipo y devuelve el producto ya configurado.
 * Añadir un tipo nuevo es una entrada más en SPECS; el cliente no cambia.
 */
export function createNotification(kind: NotificationKind, message: string): AppNotification {
  return { kind, message, ...SPECS[kind] };
}
