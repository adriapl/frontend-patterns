import { Component, ChangeDetectionStrategy, signal, computed, inject } from '@angular/core';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { RequestLog } from '../../shared/request-log/request-log';
import { TranslocoPipe } from '@jsverse/transloco';
import { MockBackend } from '../../core/mock-backend';
import { UserCardList, UserVM } from './user-card-list';

/**
 * CONTAINER (smart) — orquesta el estado y la lógica:
 * "carga" datos, mantiene el estado y maneja los eventos del hijo.
 * Delega TODO el render en el componente presentacional.
 */
@Component({
  selector: 'app-container-presentational',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, UserCardList, RequestLog, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🧩" name="Container / Presentational" category="Arquitectónico" i18nKey="container-presentational">

      <div demo>
        <div class="bar">
          <button class="btn btn-accent" (click)="reload()" [disabled]="loading()">↻ {{ 'container-presentational.demo.reload' | transloco }}</button>
          <span class="muted">{{ 'container-presentational.demo.favorites' | transloco }} {{ favoriteCount() }}</span>
        </div>

        <!-- El container NO sabe cómo se pinta; el dumb NO sabe de dónde salen los datos -->
        <app-user-card-list
          [users]="users()"
          [loading]="loading()"
          (toggleFavorite)="onToggleFavorite($event)" />

        <p class="caption">{{ 'container-presentational.demo.caption' | transloco }}</p>
        <app-request-log />
      </div>

      <div code>
        <app-code-block [title]="'container-presentational.demo.dumbTitle' | transloco" [code]="dumbCode" />
        <app-code-block [title]="'container-presentational.demo.smartTitle' | transloco" [code]="smartCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .bar { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.2rem; }
    .muted { color: var(--text-dim); font-size: 0.85rem; }
    .caption { color: var(--text-dim); font-size: 0.82rem; margin: 1.2rem 0 0.6rem; }
  `],
})
export default class ContainerPresentational {
  private readonly backend = inject(MockBackend);

  protected readonly users = signal<UserVM[]>([]);
  protected readonly loading = signal(false);
  protected readonly favoriteCount = computed(() => this.users().filter((u) => u.favorite).length);

  constructor() {
    this.reload();
  }

  /** Pide los datos al backend (responsabilidad del smart). */
  protected async reload(): Promise<void> {
    this.loading.set(true);
    try {
      const data = await this.backend.getUsers(); // GET /users
      this.users.set(data.map((u) => ({ id: u.id, name: u.name, role: u.role, favorite: false })));
    } finally {
      this.loading.set(false); // se libera aunque el backend falle
    }
  }

  protected onToggleFavorite(id: number): void {
    this.users.update((list) =>
      list.map((u) => (u.id === id ? { ...u, favorite: !u.favorite } : u)),
    );
  }

  protected readonly dumbCode = `@Component({ selector: 'app-user-card-list', /* … */ })
export class UserCardList {
  users = input.required<UserVM[]>();   // recibe estado
  loading = input(false);
  toggleFavorite = output<number>();     // emite intenciones
  // Sin servicios, sin fetch: solo pinta. Reutilizable y testeable.
}`;

  protected readonly smartCode = `export class UsersPage {       // CONTAINER
  users = signal<UserVM[]>([]);
  loading = signal(false);

  reload() { /* llama al backend y llena el signal */ }
  onToggleFavorite(id: number) { /* actualiza el estado */ }
}
// <app-user-card-list [users]="users()" (toggleFavorite)="onToggleFavorite($event)" />`;
}
