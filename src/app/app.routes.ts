import { Routes } from '@angular/router';
import { Home } from './patterns/home/home';
import { PATTERNS } from './core/patterns';

/**
 * Cada patrón se carga de forma diferida desde el registro central
 * (`core/patterns.ts`) para mantener sidebar, home y rutas sincronizados.
 */
export const routes: Routes = [
  { path: '', component: Home, title: 'Patrones Frontend · Inicio' },
  ...PATTERNS.map(({ slug, name, loadComponent }) => ({
    path: `patterns/${slug}`,
    title: name,
    loadComponent,
  })),
  { path: '**', redirectTo: '' },
];
