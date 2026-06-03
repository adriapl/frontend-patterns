import { Routes } from '@angular/router';
import { Home } from './patterns/home/home';

/**
 * Cada patrón se carga de forma diferida (loadComponent → code-splitting).
 * Para añadir uno nuevo: crea su componente con `export default`,
 * regístralo aquí y añade su meta en core/patterns.ts.
 */
export const routes: Routes = [
  { path: '', component: Home, title: 'Patrones Frontend · Inicio' },
  {
    path: 'patterns/singleton',
    title: 'Singleton',
    loadComponent: () => import('./patterns/singleton/singleton'),
  },
  {
    path: 'patterns/observer',
    title: 'Observer',
    loadComponent: () => import('./patterns/observer/observer'),
  },
  {
    path: 'patterns/strategy',
    title: 'Strategy',
    loadComponent: () => import('./patterns/strategy/strategy'),
  },
  {
    path: 'patterns/facade',
    title: 'Facade',
    loadComponent: () => import('./patterns/facade/facade'),
  },
  {
    path: 'patterns/container-presentational',
    title: 'Container / Presentational',
    loadComponent: () => import('./patterns/container-presentational/container-presentational'),
  },
  {
    path: 'patterns/adapter',
    title: 'Adapter',
    loadComponent: () => import('./patterns/adapter/adapter'),
  },
  {
    path: 'patterns/factory',
    title: 'Factory Method',
    loadComponent: () => import('./patterns/factory/factory'),
  },
  {
    path: 'patterns/builder',
    title: 'Builder',
    loadComponent: () => import('./patterns/builder/builder'),
  },
  {
    path: 'patterns/decorator',
    title: 'Decorator',
    loadComponent: () => import('./patterns/decorator/decorator'),
  },
  {
    path: 'patterns/composite',
    title: 'Composite',
    loadComponent: () => import('./patterns/composite/composite'),
  },
  {
    path: 'patterns/command',
    title: 'Command',
    loadComponent: () => import('./patterns/command/command'),
  },
  {
    path: 'patterns/state',
    title: 'State',
    loadComponent: () => import('./patterns/state/state'),
  },
  {
    path: 'patterns/chain-of-responsibility',
    title: 'Chain of Responsibility',
    loadComponent: () => import('./patterns/chain-of-responsibility/chain-of-responsibility'),
  },
  {
    path: 'patterns/proxy',
    title: 'Proxy',
    loadComponent: () => import('./patterns/proxy/proxy'),
  },
  {
    path: 'patterns/abstract-factory',
    title: 'Abstract Factory',
    loadComponent: () => import('./patterns/abstract-factory/abstract-factory'),
  },
  {
    path: 'patterns/mediator',
    title: 'Mediator',
    loadComponent: () => import('./patterns/mediator/mediator'),
  },
  { path: '**', redirectTo: '' },
];
