import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

export interface UserVM {
  id: number;
  name: string;
  role: string;
  favorite: boolean;
}

/**
 * PRESENTATIONAL (dumb) — solo presentación.
 * No inyecta servicios ni conoce de dónde vienen los datos:
 * recibe estado por `input()` y comunica intenciones por `output()`.
 * Es tonto a propósito → reutilizable y trivial de testear.
 */
@Component({
  selector: 'app-user-card-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    @if (loading()) {
      <p class="loading">{{ 'container-presentational.demo.loadingUsers' | transloco }}</p>
    } @else {
      <div class="list">
        @for (u of users(); track u.id) {
          <div class="card">
            <button class="fav" (click)="toggleFavorite.emit(u.id)" [class.on]="u.favorite"
                    [attr.aria-label]="'favorito ' + u.name">
              {{ u.favorite ? '★' : '☆' }}
            </button>
            <div class="info">
              <strong>{{ u.name }}</strong>
              <span class="role">{{ u.role }}</span>
            </div>
          </div>
        } @empty {
          <p class="loading">{{ 'container-presentational.demo.noUsers' | transloco }}</p>
        }
      </div>
    }
  `,
  styles: [`
    .loading { color: var(--text-dim); }
    .list { display: grid; grid-template-columns: repeat(auto-fill, minmax(200px, 1fr)); gap: 0.75rem; }
    .card { display: flex; align-items: center; gap: 0.6rem; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 0.8rem; }
    .fav { background: transparent; border: none; font-size: 1.3rem; color: var(--text-dim); line-height: 1; }
    .fav.on { color: var(--warn); }
    .info { display: flex; flex-direction: column; }
    .role { color: var(--text-dim); font-size: 0.8rem; }
  `],
})
export class UserCardList {
  readonly users = input.required<UserVM[]>();
  readonly loading = input(false);
  readonly toggleFavorite = output<number>();
}
