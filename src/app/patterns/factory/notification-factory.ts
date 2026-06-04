/**
 * FACTORY METHOD — un Creator base contiene la lógica común y delega la
 * creación del producto en un método fábrica. Cada Creator concreto sobrescribe
 * ese método para devolver un producto distinto, manteniendo al cliente acoplado
 * a abstracciones y no a clases concretas.
 */
export type NotificationKind = 'success' | 'error' | 'warning' | 'info';

export interface AppNotification {
  readonly kind: NotificationKind;
  readonly icon: string;
  readonly color: string;
  readonly title: string;
  readonly message: string;
}

abstract class BaseNotification implements AppNotification {
  abstract readonly kind: NotificationKind;
  abstract readonly icon: string;
  abstract readonly color: string;
  abstract readonly title: string;

  constructor(readonly message: string) {}
}

class SuccessNotification extends BaseNotification {
  readonly kind = 'success';
  readonly icon = '✅';
  readonly color = 'var(--good)';
  readonly title = 'Éxito';
}

class ErrorNotification extends BaseNotification {
  readonly kind = 'error';
  readonly icon = '⛔';
  readonly color = 'var(--warn)';
  readonly title = 'Error';
}

class WarningNotification extends BaseNotification {
  readonly kind = 'warning';
  readonly icon = '⚠️';
  readonly color = '#e0a83a';
  readonly title = 'Aviso';
}

class InfoNotification extends BaseNotification {
  readonly kind = 'info';
  readonly icon = 'ℹ️';
  readonly color = 'var(--accent)';
  readonly title = 'Información';
}

/**
 * Creator: su responsabilidad principal no es "hacer new", sino aplicar una
 * operación común sobre un producto abstracto. El método fábrica queda como
 * punto de extensión para subclases.
 */
abstract class NotificationCreator {
  create(message: string): AppNotification {
    const notification = this.createNotification(message);
    return notification;
  }

  protected abstract createNotification(message: string): AppNotification;
}

class SuccessNotificationCreator extends NotificationCreator {
  protected createNotification(message: string): AppNotification {
    return new SuccessNotification(message);
  }
}

class ErrorNotificationCreator extends NotificationCreator {
  protected createNotification(message: string): AppNotification {
    return new ErrorNotification(message);
  }
}

class WarningNotificationCreator extends NotificationCreator {
  protected createNotification(message: string): AppNotification {
    return new WarningNotification(message);
  }
}

class InfoNotificationCreator extends NotificationCreator {
  protected createNotification(message: string): AppNotification {
    return new InfoNotification(message);
  }
}

const CREATORS: Record<NotificationKind, NotificationCreator> = {
  success: new SuccessNotificationCreator(),
  error: new ErrorNotificationCreator(),
  warning: new WarningNotificationCreator(),
  info: new InfoNotificationCreator(),
};

/**
 * Selección de creator en el borde de la app. La creación real del producto
 * ocurre dentro del Factory Method sobrescrito por cada Creator concreto.
 */
export function createNotification(kind: NotificationKind, message: string): AppNotification {
  return CREATORS[kind].create(message);
}
