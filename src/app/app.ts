import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';
import { TranslocoPipe } from '@jsverse/transloco';
import { PATTERNS, PatternCategory, PatternMeta } from './core/patterns';
import { LanguageFacade } from './core/i18n';
import { LanguageSwitcher } from './shared/language-switcher/language-switcher';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, TranslocoPipe, LanguageSwitcher],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  /** Fachada de idioma (oculta Transloco). El dropdown del sidebar la usa. */
  protected readonly i18n = inject(LanguageFacade);

  /** Patrones agrupados por categoría para el sidebar. */
  protected readonly groups = computed(() => {
    const map = new Map<PatternCategory, PatternMeta[]>();
    for (const p of PATTERNS) {
      const list = map.get(p.category) ?? [];
      list.push(p);
      map.set(p.category, list);
    }
    return [...map.entries()].map(([category, items]) => ({ category, items }));
  });
}
