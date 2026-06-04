import { describe, expect, it } from 'vitest';
import { createNotification, NotificationKind } from './notification-factory';

describe('createNotification (Factory Method)', () => {
  it('builds the product matching the requested kind', () => {
    const n = createNotification('success', 'Pago completado');
    expect(n.kind).toBe('success');
    expect(n.message).toBe('Pago completado');
    expect(n.icon).toBe('✅');
  });

  it('produces a distinct, well-formed product for every kind', () => {
    const kinds: NotificationKind[] = ['success', 'error', 'warning', 'info'];
    for (const kind of kinds) {
      const n = createNotification(kind, 'x');
      expect(n.kind).toBe(kind);
      expect(n.icon).toBeTruthy();
      expect(n.title).toBeTruthy();
      expect(n.color).toBeTruthy();
    }
  });
});
