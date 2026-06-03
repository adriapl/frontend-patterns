export type PatternCategory =
  | 'Creacional'
  | 'Estructural'
  | 'De comportamiento'
  | 'Arquitectónico';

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
}

/**
 * Registro central de patrones. Es la única fuente de verdad:
 * de aquí se construyen el sidebar, la home y las rutas (lazy).
 * Para añadir un patrón nuevo: 1) crea su carpeta en patterns/,
 * 2) registra el loadComponent en app.routes.ts, 3) añade su meta aquí.
 */
export const PATTERNS: readonly PatternMeta[] = [
  {
    slug: 'singleton',
    name: 'Singleton',
    category: 'Creacional',
    tagline: 'Una única instancia compartida en toda la app (servicios providedIn: root).',
    icon: '🔂',
  },
  {
    slug: 'observer',
    name: 'Observer',
    category: 'De comportamiento',
    tagline: 'Productores emiten, múltiples observadores reaccionan (Signals y RxJS).',
    icon: '📡',
  },
  {
    slug: 'strategy',
    name: 'Strategy',
    category: 'De comportamiento',
    tagline: 'Algoritmos intercambiables seleccionables en tiempo de ejecución.',
    icon: '🎯',
  },
  {
    slug: 'facade',
    name: 'Facade',
    category: 'Estructural',
    tagline: 'Una API simple que oculta varios subsistemas (state facade).',
    icon: '🪟',
  },
  {
    slug: 'container-presentational',
    name: 'Container / Presentational',
    category: 'Arquitectónico',
    tagline: 'Separa el "qué datos" (smart) del "cómo se ve" (dumb).',
    icon: '🧩',
  },
  {
    slug: 'adapter',
    name: 'Adapter',
    category: 'Estructural',
    tagline: 'Traduce una API externa al modelo que tu app espera.',
    icon: '🔌',
  },
  {
    slug: 'factory',
    name: 'Factory Method',
    category: 'Creacional',
    tagline: 'Un punto único decide qué objeto concreto crear según el tipo.',
    icon: '🏭',
  },
  {
    slug: 'builder',
    name: 'Builder',
    category: 'Creacional',
    tagline: 'Construye objetos complejos paso a paso con una API fluida.',
    icon: '🧱',
  },
  {
    slug: 'decorator',
    name: 'Decorator',
    category: 'Estructural',
    tagline: 'Añade responsabilidades envolviendo el objeto, sin herencia.',
    icon: '🎁',
  },
  {
    slug: 'composite',
    name: 'Composite',
    category: 'Estructural',
    tagline: 'Árboles parte-todo: trata igual a la hoja y al contenedor.',
    icon: '🌳',
  },
  {
    slug: 'command',
    name: 'Command',
    category: 'De comportamiento',
    tagline: 'Acciones como objetos: deshacer/rehacer, encolar, registrar.',
    icon: '⌨️',
  },
  {
    slug: 'state',
    name: 'State',
    category: 'De comportamiento',
    tagline: 'El objeto cambia de comportamiento al cambiar su estado interno.',
    icon: '🔄',
  },
  {
    slug: 'chain-of-responsibility',
    name: 'Chain of Responsibility',
    category: 'De comportamiento',
    tagline: 'La petición viaja por una fila de manejadores hasta que uno la atiende.',
    icon: '⛓️',
  },
  {
    slug: 'proxy',
    name: 'Proxy',
    category: 'Estructural',
    tagline: 'Un sustituto con la misma cara que controla el acceso (caché, lazy, permisos).',
    icon: '🛡️',
  },
  {
    slug: 'abstract-factory',
    name: 'Abstract Factory',
    category: 'Creacional',
    tagline: 'Crea familias de objetos que combinan entre sí (temas, kits de UI).',
    icon: '🎨',
  },
  {
    slug: 'mediator',
    name: 'Mediator',
    category: 'De comportamiento',
    tagline: 'Los componentes se coordinan por un hub central, no entre ellos.',
    icon: '🗼',
  },
] as const;

export function patternBySlug(slug: string): PatternMeta | undefined {
  return PATTERNS.find((p) => p.slug === slug);
}
