export interface CardConfig {
  title: string;
  subtitle: string;
  color: string;
  badge: string;
  tags: string[];
  actions: string[];
}

// Prototype interface
export interface Cloneable<T> {
  clone(): T;
}

export class CardTemplate implements Cloneable<CardTemplate> {
  constructor(public config: CardConfig) {}

  // Deep-clones the config so modifying the clone never affects the original.
  clone(): CardTemplate {
    return new CardTemplate({
      ...this.config,
      tags: [...this.config.tags],
      actions: [...this.config.actions],
    });
  }
}

export class PrototypeRegistry<T extends Cloneable<T>> {
  constructor(private readonly prototypes: Record<string, T>) {}

  get(key: string): T {
    const prototype = this.prototypes[key];
    if (!prototype) throw new Error(`Unknown prototype: ${key}`);
    return prototype;
  }

  clone(key: string): T {
    return this.get(key).clone();
  }

  entries(): Array<{ key: string; prototype: T }> {
    return Object.entries(this.prototypes).map(([key, prototype]) => ({ key, prototype }));
  }
}

// Pre-built prototypes — the registry the client clones from.
export const PROTOTYPES: Record<string, CardTemplate> = {
  product: new CardTemplate({
    title: 'Product Card',
    subtitle: 'E-commerce item',
    color: '#4a90e2',
    badge: 'NEW',
    tags: ['featured', 'sale'],
    actions: ['Add to cart', 'Wishlist'],
  }),
  article: new CardTemplate({
    title: 'Article Card',
    subtitle: 'Blog post',
    color: '#7b68ee',
    badge: 'READ',
    tags: ['tech', 'tutorial'],
    actions: ['Read more', 'Share'],
  }),
  profile: new CardTemplate({
    title: 'User Profile',
    subtitle: 'Team member',
    color: '#27ae60',
    badge: 'PRO',
    tags: ['admin', 'active'],
    actions: ['Message', 'Follow'],
  }),
};

export const CARD_PROTOTYPES = new PrototypeRegistry(PROTOTYPES);
