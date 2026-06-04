# Frontend Patterns

An interactive catalog of design patterns implemented with **Angular 22**. Each pattern has a dedicated page with real code, a live demo, and bilingual explanations (EN / ES).

## Patterns included

### Creational
| Pattern | Example in the app |
|---|---|
| 🔂 Singleton | `CartStore` as a shared root-level service |
| 🏭 Factory Method | `NotificationFactory` that creates alerts, toasts, or banners |
| 🧱 Builder | Fluent pizza builder constructed step by step |
| 🎨 Abstract Factory | UI theme families (light / dark) |

### Structural
| Pattern | Example in the app |
|---|---|
| 🪟 Facade | `CheckoutFacade` orchestrating stock, payment, and shipping |
| 🔌 Adapter | Translating an external weather API into the app's internal model |
| 🎁 Decorator | Adding extras to a base coffee without modifying the original class |
| 🌳 Composite | File system (leaves and folders sharing the same interface) |
| 🛡️ Proxy | `CachingUserApi` with transparent caching and request logging |

### Behavioral
| Pattern | Example in the app |
|---|---|
| 📡 Observer | Signals and RxJS: producers emit, multiple observers react |
| 🎯 Strategy | Interchangeable discount strategies selected at runtime |
| ⌨️ Command | Action history with undo/redo support |
| 🔄 State | Order lifecycle (pending → preparing → shipped → delivered) |
| ⛓️ Chain of Responsibility | Validation pipeline where each handler passes or stops the request |
| 🗼 Mediator | Central hub coordinating profile components without them knowing each other |

### Architectural
| Pattern | Example in the app |
|---|---|
| 🧩 Container / Presentational | Smart (data) / dumb (view) split in a user list |

## Stack

- **Angular 22** — standalone components, signals, lazy routes
- **Transloco 8** — i18n (EN / ES)
- **Vitest 4** — unit tests
- **Prettier** — code formatting
- **TypeScript 6**

## Requirements

- Node.js `22.22.3` (see `.nvmrc`)
- npm `10.9.8`

## Getting started

```bash
# Install dependencies
npm install

# Development server
npm start
# → http://localhost:4200
```

## Available scripts

| Command | Description |
|---|---|
| `npm start` | Development server with hot-reload |
| `npm run build` | Production build (output in `dist/`) |
| `npm run watch` | Incremental build in development mode |
| `npm test` | Unit tests with Vitest |

## Project structure

```
src/app/
├── core/
│   ├── patterns.ts          # Central pattern registry (single source of truth)
│   ├── i18n.ts              # Language facade over Transloco
│   └── mock-backend.ts      # Simulated backend for network examples
├── patterns/                # One directory per pattern (lazy-loaded)
│   ├── singleton/
│   ├── factory/
│   └── ...
└── shared/
    ├── code-block/          # Source code viewer
    ├── language-switcher/   # EN / ES selector
    ├── pattern-shell/       # Reusable layout for each pattern page
    └── request-log/         # Simulated HTTP request log
public/i18n/
├── en.json                  # English translations
└── es.json                  # Spanish translations
```

## Adding a new pattern

1. Create the folder `src/app/patterns/<slug>/`.
2. Implement the page component and the pattern logic.
3. Register the pattern in `src/app/core/patterns.ts` with its `slug`, `name`, `category`, `tagline`, `icon`, and `loadComponent`.

The sidebar, home page, and routes are generated automatically from that registry.
