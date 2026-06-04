import type { Route } from '@angular/router';

export type PatternCategory = 'Creacional' | 'Estructural' | 'De comportamiento' | 'Arquitectónico';

export interface PatternMeta {
  /** Segmento de URL: /patterns/<slug> */
  slug: string;
  /** Nombre mostrado */
  name: string;
  category: PatternCategory;
  /** Resumen de una línea */
  tagline: string;
  /** Emoji/icono */
  icon: string;
  /** Carga diferida del componente de la página del patrón. */
  loadComponent: NonNullable<Route['loadComponent']>;
}

/**
 * Registro central de patrones. Es la única fuente de verdad:
 * de aquí se construyen el sidebar, la home y las rutas (lazy).
 * Para añadir un patrón nuevo: crea su carpeta en patterns/ y añade su meta aquí.
 */
export const PATTERNS: readonly PatternMeta[] = [
  {
    slug: 'singleton',
    name: 'Singleton',
    category: 'Creacional',
    tagline: 'Una única instancia compartida por el inyector raíz de Angular.',
    icon: '🔂',
    loadComponent: () => import('../patterns/singleton/singleton'),
  },
  {
    slug: 'observer',
    name: 'Observer',
    category: 'De comportamiento',
    tagline: 'Productores emiten, múltiples observadores reaccionan (Signals y RxJS).',
    icon: '📡',
    loadComponent: () => import('../patterns/observer/observer'),
  },
  {
    slug: 'strategy',
    name: 'Strategy',
    category: 'De comportamiento',
    tagline: 'Algoritmos intercambiables seleccionables en tiempo de ejecución.',
    icon: '🎯',
    loadComponent: () => import('../patterns/strategy/strategy'),
  },
  {
    slug: 'facade',
    name: 'Facade',
    category: 'Estructural',
    tagline: 'Una API simple que oculta varios subsistemas (state facade).',
    icon: '🪟',
    loadComponent: () => import('../patterns/facade/facade'),
  },
  {
    slug: 'container-presentational',
    name: 'Container / Presentational',
    category: 'Arquitectónico',
    tagline: 'Separa el "qué datos" (smart) del "cómo se ve" (dumb).',
    icon: '🧩',
    loadComponent: () => import('../patterns/container-presentational/container-presentational'),
  },
  {
    slug: 'adapter',
    name: 'Adapter',
    category: 'Estructural',
    tagline: 'Traduce una API externa al modelo que tu app espera.',
    icon: '🔌',
    loadComponent: () => import('../patterns/adapter/adapter'),
  },
  {
    slug: 'factory',
    name: 'Factory Method',
    category: 'Creacional',
    tagline: 'Un creator base delega en subclases qué producto concreto crear.',
    icon: '🏭',
    loadComponent: () => import('../patterns/factory/factory'),
  },
  {
    slug: 'builder',
    name: 'Builder',
    category: 'Creacional',
    tagline: 'Construye objetos complejos paso a paso con una API fluida.',
    icon: '🧱',
    loadComponent: () => import('../patterns/builder/builder'),
  },
  {
    slug: 'decorator',
    name: 'Decorator',
    category: 'Estructural',
    tagline: 'Añade responsabilidades envolviendo el objeto, sin herencia.',
    icon: '🎁',
    loadComponent: () => import('../patterns/decorator/decorator'),
  },
  {
    slug: 'composite',
    name: 'Composite',
    category: 'Estructural',
    tagline: 'Árboles parte-todo: trata igual a la hoja y al contenedor.',
    icon: '🌳',
    loadComponent: () => import('../patterns/composite/composite'),
  },
  {
    slug: 'command',
    name: 'Command',
    category: 'De comportamiento',
    tagline: 'Acciones como objetos: deshacer/rehacer, encolar, registrar.',
    icon: '⌨️',
    loadComponent: () => import('../patterns/command/command'),
  },
  {
    slug: 'state',
    name: 'State',
    category: 'De comportamiento',
    tagline: 'El contexto delega su comportamiento al objeto estado activo.',
    icon: '🔄',
    loadComponent: () => import('../patterns/state/state'),
  },
  {
    slug: 'chain-of-responsibility',
    name: 'Chain of Responsibility',
    category: 'De comportamiento',
    tagline: 'La petición viaja por una fila de manejadores hasta que uno la atiende.',
    icon: '⛓️',
    loadComponent: () => import('../patterns/chain-of-responsibility/chain-of-responsibility'),
  },
  {
    slug: 'proxy',
    name: 'Proxy',
    category: 'Estructural',
    tagline: 'Un sustituto con la misma cara que controla el acceso (caché, lazy, permisos).',
    icon: '🛡️',
    loadComponent: () => import('../patterns/proxy/proxy'),
  },
  {
    slug: 'abstract-factory',
    name: 'Abstract Factory',
    category: 'Creacional',
    tagline: 'Crea familias de objetos que combinan entre sí (temas, kits de UI).',
    icon: '🎨',
    loadComponent: () => import('../patterns/abstract-factory/abstract-factory'),
  },
  {
    slug: 'mediator',
    name: 'Mediator',
    category: 'De comportamiento',
    tagline: 'Los componentes se coordinan por un hub central, no entre ellos.',
    icon: '🗼',
    loadComponent: () => import('../patterns/mediator/mediator'),
  },
  {
    slug: 'bridge',
    name: 'Bridge',
    category: 'Estructural',
    tagline: 'Separa abstracción e implementación en jerarquías independientes.',
    icon: '🌉',
    loadComponent: () => import('../patterns/bridge/bridge'),
  },
  {
    slug: 'flyweight',
    name: 'Flyweight',
    category: 'Estructural',
    tagline: 'Comparte el estado intrínseco entre miles de objetos para ahorrar memoria.',
    icon: '🪶',
    loadComponent: () => import('../patterns/flyweight/flyweight'),
  },
  {
    slug: 'iterator',
    name: 'Iterator',
    category: 'De comportamiento',
    tagline: 'Recorre una colección sin exponer su estructura interna.',
    icon: '🗂️',
    loadComponent: () => import('../patterns/iterator/iterator'),
  },
  {
    slug: 'memento',
    name: 'Memento',
    category: 'De comportamiento',
    tagline: 'Guarda y restaura el estado anterior de un objeto sin violar su encapsulación.',
    icon: '📸',
    loadComponent: () => import('../patterns/memento/memento'),
  },
  {
    slug: 'prototype',
    name: 'Prototype',
    category: 'Creacional',
    tagline: 'Crea nuevos objetos clonando un prototipo ya configurado.',
    icon: '🧬',
    loadComponent: () => import('../patterns/prototype/prototype'),
  },
  {
    slug: 'template-method',
    name: 'Template Method',
    category: 'De comportamiento',
    tagline: 'Define el esqueleto de un algoritmo en la clase base y deja que las subclases sobreescriban pasos concretos.',
    icon: '📋',
    loadComponent: () => import('../patterns/template-method/template-method'),
  },
  {
    slug: 'visitor',
    name: 'Visitor',
    category: 'De comportamiento',
    tagline: 'Añade operaciones a objetos sin modificar sus clases, usando doble despacho.',
    icon: '🚶',
    loadComponent: () => import('../patterns/visitor/visitor'),
  },
] as const;

export function patternBySlug(slug: string): PatternMeta | undefined {
  return PATTERNS.find((p) => p.slug === slug);
}
