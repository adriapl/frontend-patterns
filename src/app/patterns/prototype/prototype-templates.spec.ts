import { describe, expect, it } from 'vitest';
import { CARD_PROTOTYPES, CardTemplate, Cloneable } from './prototype-templates';

describe('PrototypeRegistry', () => {
  it('clones through the Cloneable interface without mutating the prototype', () => {
    const original: Cloneable<CardTemplate> = CARD_PROTOTYPES.get('product');
    const copy = original.clone();

    copy.config.title = 'Custom product';
    copy.config.tags.push('custom');

    expect(CARD_PROTOTYPES.get('product').config.title).toBe('Product Card');
    expect(CARD_PROTOTYPES.get('product').config.tags).not.toContain('custom');
    expect(copy.config.title).toBe('Custom product');
  });
});
