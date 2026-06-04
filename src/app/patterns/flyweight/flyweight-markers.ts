// Intrinsic state — immutable, shared across many markers of the same category.
export interface MarkerType {
  readonly category: string;
  readonly color: string;
  readonly icon: string;
  draw(extrinsic: MarkerPlacement): string;
}

export interface MarkerPlacement {
  readonly x: number;
  readonly y: number;
  readonly label: string;
}

const STYLES: Record<string, { color: string; icon: string }> = {
  restaurant: { color: '#e74c3c', icon: '🍽️' },
  park:        { color: '#27ae60', icon: '🌿' },
  shop:        { color: '#3498db', icon: '🛍️' },
  hotel:       { color: '#9b59b6', icon: '🏨' },
  museum:      { color: '#e67e22', icon: '🏛️' },
};

// Flyweight factory — returns an existing object or creates a new one.
export class MarkerTypeFactory {
  private readonly pool = new Map<string, MarkerType>();

  get(category: string): MarkerType {
    if (!this.pool.has(category)) {
      const s = STYLES[category] ?? { color: '#95a5a6', icon: '📍' };
      this.pool.set(category, {
        category,
        ...s,
        draw: ({ x, y, label }) => `${label}: ${category} @ ${x}%, ${y}%`,
      });
    }
    return this.pool.get(category)!;
  }

  get poolSize(): number { return this.pool.size; }
  get types(): readonly MarkerType[] { return [...this.pool.values()]; }
}

// Context — holds extrinsic (unique) state + a reference to the flyweight.
export interface MapMarker {
  readonly id: number;
  readonly x: number;  // 0-100%
  readonly y: number;  // 0-100%
  readonly label: string;
  readonly type: MarkerType;
}

export const CATEGORIES = Object.keys(STYLES);

export function buildMarkers(factory: MarkerTypeFactory, count: number): MapMarker[] {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    x: Math.round(Math.random() * 90),
    y: Math.round(Math.random() * 85),
    label: `${CATEGORIES[i % CATEGORIES.length]} ${i + 1}`,
    type: factory.get(CATEGORIES[i % CATEGORIES.length]),
  }));
}
