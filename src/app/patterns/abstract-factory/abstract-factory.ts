import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { UIThemeFactory, THEME_FACTORIES } from './ui-themes';

@Component({
  selector: 'app-abstract-factory',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🎨" name="Abstract Factory" category="Creacional" i18nKey="abstract-factory">

      <div demo>
        <p class="hint">{{ 'abstract-factory.demo.hint' | transloco }}</p>

        <div class="picker">
          @for (f of factories; track f.id) {
            <button class="btn" [class.on]="f.id === factory().id" (click)="select(f)">{{ ('abstract-factory.demo.theme.' + f.id) | transloco }}</button>
          }
        </div>

        <div class="preview" [style.background]="card().bg" [style.border-color]="card().border">
          <div class="pv-head">
            <span class="pv-title" [style.color]="card().text">{{ 'abstract-factory.demo.cardTitle' | transloco }}</span>
            <span class="pv-badge" [style.background]="badge().bg" [style.color]="badge().color">{{ 'abstract-factory.demo.badge' | transloco }}</span>
          </div>
          <p class="pv-body" [style.color]="card().text"
             [innerHTML]="'abstract-factory.demo.body' | transloco: { name: (('abstract-factory.demo.theme.' + factory().id) | transloco) }"></p>
          <button
            class="pv-btn"
            [style.background]="button().bg"
            [style.color]="button().color"
            [style.border]="'1px solid ' + button().border"
            [style.border-radius]="button().radius">
            {{ 'abstract-factory.demo.mainAction' | transloco }}
          </button>
        </div>
      </div>

      <div code>
        <app-code-block title="ui-themes.ts" [code]="factoryCode" />
        <app-code-block [title]="'abstract-factory.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    .picker { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1.2rem; }
    .btn.on { background: var(--accent); border-color: var(--accent); color: #061018; }
    .preview { border: 1px solid; border-radius: 12px; padding: 1.3rem; max-width: 420px; transition: all 0.2s; }
    .pv-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.6rem; }
    .pv-title { font-weight: 700; font-size: 1.05rem; }
    .pv-badge { font-size: 0.65rem; font-weight: 700; padding: 0.15rem 0.5rem; border-radius: 12px; letter-spacing: 0.05em; }
    .pv-body { font-size: 0.9rem; margin: 0 0 1rem; line-height: 1.5; }
    .pv-btn { padding: 0.5rem 1.1rem; font-weight: 600; cursor: pointer; font-size: 0.9rem; }
  `],
})
export default class AbstractFactory {
  protected readonly factories = THEME_FACTORIES;
  protected readonly factory = signal<UIThemeFactory>(THEME_FACTORIES[1]); // oscuro por defecto

  // Todas las piezas salen de la MISMA fábrica → coherencia garantizada.
  protected readonly button = computed(() => this.factory().createButton());
  protected readonly card = computed(() => this.factory().createCard());
  protected readonly badge = computed(() => this.factory().createBadge());

  protected select(f: UIThemeFactory): void {
    this.factory.set(f);
  }

  protected readonly factoryCode = `interface UIThemeFactory {            // fábrica abstracta
  createButton(): ButtonStyle;
  createCard(): CardStyle;
  createBadge(): BadgeStyle;
}

class DarkThemeFactory implements UIThemeFactory {   // una variante coherente
  createButton() { return { bg: '#6ca8ff', color: '#061018' }; }
  createCard()   { return { bg: '#141a24', text: '#d6e2f0' }; }
  createBadge()  { return { bg: '#1d2735', color: '#6ca8ff' }; }
}
// NeonThemeFactory, LightThemeFactory… producen su propio juego`;

  protected readonly usageCode = `// El cliente recibe UNA fábrica; no sabe cuál es en concreto
function render(factory: UIThemeFactory) {
  const btn  = factory.createButton();   // todas las piezas combinan
  const card = factory.createCard();     // porque vienen de la
  const tag  = factory.createBadge();    // MISMA fábrica
}

// Cambiar el tema = pasar otra fábrica. El render no cambia.
render(new NeonThemeFactory());`;
}
