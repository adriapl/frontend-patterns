import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { PATTERNS } from '../../core/patterns';

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TranslocoPipe],
  template: `
    <section class="hero">
      <span class="tag">{{ 'home.tag' | transloco }}</span>
      <h1>{{ 'home.title' | transloco }}</h1>
      <p [innerHTML]="'home.lead' | transloco"></p>
    </section>

    <div class="cards">
      @for (p of patterns; track p.slug) {
        <a class="card" [routerLink]="['/patterns', p.slug]">
          <div class="top">
            <span class="icon">{{ p.icon }}</span>
            <span class="tag">{{ ('categories.' + p.category) | transloco }}</span>
          </div>
          <h3>{{ p.name }}</h3>
          <p>{{ ('patterns.' + p.slug + '.tagline') | transloco }}</p>
          <span class="go">{{ 'home.cta' | transloco }}</span>
        </a>
      }
    </div>
  `,
  styles: [`
    .hero { max-width: 720px; margin-bottom: 2.5rem; }
    .hero h1 { font-size: 2.3rem; margin: 0.8rem 0 0.6rem; }
    .hero p { color: var(--text-dim); font-size: 1.05rem; }
    .cards {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
      gap: 1rem;
    }
    .card {
      display: flex;
      flex-direction: column;
      background: var(--bg-elev);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 1.1rem;
      color: var(--text);
      text-decoration: none;
      transition: transform 0.12s, border-color 0.12s;
    }
    .card:hover { transform: translateY(-3px); border-color: var(--accent); text-decoration: none; }
    .top { display: flex; justify-content: space-between; align-items: center; }
    .icon { font-size: 1.7rem; }
    .card h3 { margin: 0.7rem 0 0.3rem; }
    .card p { color: var(--text-dim); font-size: 0.9rem; flex: 1; margin: 0 0 0.8rem; }
    .go { color: var(--accent); font-size: 0.85rem; font-weight: 600; }
  `],
})
export class Home {
  protected readonly patterns = PATTERNS;
}
