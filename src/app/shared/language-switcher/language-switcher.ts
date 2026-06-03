import { Component, ChangeDetectionStrategy, input, output } from '@angular/core';
import { LangOption } from '../../core/i18n';

/**
 * PRESENTATIONAL (dumb) — solo pinta el dropdown de idioma.
 * No conoce Transloco ni la fachada: recibe la lista y el idioma actual por
 * input() y emite el código elegido por output(). El container (App) lo conecta.
 */
@Component({
  selector: 'app-language-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <label class="ls">
      <span class="globe">🌐</span>
      <select [value]="current()" (change)="changed.emit(value($event))">
        @for (l of languages(); track l.code) {
          <option [value]="l.code">{{ l.flag }} {{ l.label }}</option>
        }
      </select>
    </label>
  `,
  styles: [`
    .ls { display: flex; align-items: center; gap: 0.4rem; }
    .globe { font-size: 0.95rem; }
    select {
      flex: 1;
      background: var(--bg-elev);
      color: var(--text);
      border: 1px solid var(--border);
      border-radius: 8px;
      padding: 0.35rem 0.5rem;
      font-size: 0.82rem;
      cursor: pointer;
    }
    select:hover { border-color: var(--accent); }
  `],
})
export class LanguageSwitcher {
  readonly languages = input.required<readonly LangOption[]>();
  readonly current = input.required<string>();
  readonly changed = output<string>();

  protected value(e: Event): string {
    return (e.target as HTMLSelectElement).value;
  }
}
