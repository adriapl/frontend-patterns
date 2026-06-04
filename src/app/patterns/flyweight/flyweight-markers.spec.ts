import { describe, expect, it } from 'vitest';
import { MarkerTypeFactory, buildMarkers } from './flyweight-markers';

describe('MarkerTypeFactory (Flyweight)', () => {
  it('reuses one flyweight per intrinsic category', () => {
    const factory = new MarkerTypeFactory();
    const markers = buildMarkers(factory, 20);

    expect(markers).toHaveLength(20);
    expect(factory.poolSize).toBe(5);
    expect(markers[0].type).toBe(markers[5].type);
  });

  it('keeps extrinsic state outside the flyweight', () => {
    const factory = new MarkerTypeFactory();
    const type = factory.get('restaurant');

    expect(type.draw({ x: 10, y: 20, label: 'A' })).toContain('10%, 20%');
    expect(type.draw({ x: 80, y: 40, label: 'B' })).toContain('80%, 40%');
    expect(factory.poolSize).toBe(1);
  });
});
