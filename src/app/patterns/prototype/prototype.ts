import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { CardTemplate, CARD_PROTOTYPES } from './prototype-templates';

@Component({
  selector: 'app-prototype',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🧬" name="Prototype" category="Creacional" i18nKey="prototype">

      <div demo>
        <h4 class="section-title">{{ 'prototype.demo.templates' | transloco }}</h4>
        <div class="cards">
          @for (entry of protoEntries; track entry.key) {
            <div class="card" [style.border-color]="entry.tpl.config.color">
              <div class="card-header" [style.background]="entry.tpl.config.color + '22'">
                <strong [style.color]="entry.tpl.config.color">{{ cardTitle(entry.key) }}</strong>
                <span class="badge" [style.background]="entry.tpl.config.color">{{ entry.tpl.config.badge }}</span>
              </div>
              <p class="subtitle">{{ cardSubtitle(entry.key) }}</p>
              <div class="tags">
                @for (t of cardTags(entry.key); track t) {
                  <span class="tag">{{ t }}</span>
                }
              </div>
              <button (click)="cloneFrom(entry.key)" [style.border-color]="entry.tpl.config.color" [style.color]="entry.tpl.config.color">
                🧬 {{ 'prototype.demo.clone' | transloco }}
              </button>
            </div>
          }
        </div>

        @if (clone()) {
          <div class="clone-section">
            <h4 class="section-title">{{ 'prototype.demo.cloneOf' | transloco }} <em>{{ cloneSource() }}</em></h4>
            <div class="card cloned" [style.border-color]="clone()!.config.color">
              <div class="card-header" [style.background]="clone()!.config.color + '22'">
                <input class="edit-title" [value]="clone()!.config.title"
                  (input)="editTitle($event)" [style.color]="clone()!.config.color" />
                <span class="badge" [style.background]="clone()!.config.color">{{ clone()!.config.badge }}</span>
              </div>
              <p class="hint-sm">{{ 'prototype.demo.editHint' | transloco }}</p>
              <p class="orig-note">{{ 'prototype.demo.origNote' | transloco }} <strong>{{ originalTitle() }}</strong></p>
            </div>
          </div>
        }

        <p class="hint" [innerHTML]="'prototype.demo.hint' | transloco"></p>
      </div>

      <div code>
        <app-code-block title="prototype-templates.ts" [code]="protoCode" />
        <app-code-block [title]="'prototype.demo.usageTitle' | transloco" [code]="useCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .section-title { margin: 0 0 0.75rem; font-size: 0.9rem; }
    .cards { display: grid; grid-template-columns: repeat(auto-fill, minmax(190px, 1fr)); gap: 0.75rem; margin-bottom: 1.5rem; }
    .card { background: var(--bg-elev); border: 2px solid var(--border); border-radius: 10px; padding: 0; overflow: hidden; display: flex; flex-direction: column; }
    .card-header { padding: 0.7rem 0.9rem; display: flex; justify-content: space-between; align-items: center; }
    strong { font-size: 0.9rem; }
    .badge { font-size: 0.68rem; padding: 0.15rem 0.5rem; border-radius: 20px; color: #fff; font-weight: 700; }
    .subtitle { font-size: 0.78rem; color: var(--text-dim); margin: 0.4rem 0.9rem; }
    .tags { display: flex; gap: 0.4rem; flex-wrap: wrap; padding: 0 0.9rem 0.6rem; }
    .tag { font-size: 0.72rem; background: var(--bg); border: 1px solid var(--border); border-radius: 20px; padding: 0.1rem 0.5rem; }
    .card button { margin: 0.5rem 0.9rem 0.9rem; padding: 0.3rem 0.8rem; border: 1px solid; border-radius: 6px; background: transparent; cursor: pointer; font-size: 0.82rem; }
    .clone-section { margin-bottom: 1.5rem; }
    .cloned { max-width: 280px; }
    .edit-title { background: transparent; border: none; border-bottom: 1px dashed currentColor; font-weight: 600; font-size: 0.9rem; width: 140px; }
    .hint-sm { font-size: 0.78rem; color: var(--text-dim); margin: 0.4rem 0.9rem 0.2rem; }
    .orig-note { font-size: 0.78rem; color: var(--text-dim); margin: 0.2rem 0.9rem 0.75rem; }
    .hint { font-size: 0.84rem; color: var(--text-dim); }
  `],
})
export default class PrototypePage {
  private readonly t = inject(TranslocoService);

  protected readonly protoEntries = CARD_PROTOTYPES
    .entries()
    .map(({ key, prototype }) => ({ key, tpl: prototype }));

  protected readonly clone        = signal<CardTemplate | null>(null);
  protected readonly cloneSource  = signal('');
  protected readonly originalTitle = signal('');

  protected cloneFrom(key: string): void {
    const original = CARD_PROTOTYPES.get(key);
    const localizedTitle = this.cardTitle(key);
    const cloned = CARD_PROTOTYPES.clone(key);
    cloned.config.title = localizedTitle;

    this.cloneSource.set(localizedTitle);
    this.originalTitle.set(localizedTitle);
    this.clone.set(cloned);  // cloned via registry, not a concrete constructor
  }

  protected editTitle(e: Event): void {
    const c = this.clone();
    if (!c) return;
    const updated = c.clone();
    updated.config.title = (e.target as HTMLInputElement).value;
    this.clone.set(updated);
  }

  protected cardTitle(key: string): string {
    return this.t.translate(`prototype.demo.cards.${key}.title`);
  }

  protected cardSubtitle(key: string): string {
    return this.t.translate(`prototype.demo.cards.${key}.subtitle`);
  }

  protected cardTags(key: string): readonly string[] {
    const tags = this.t.translate(`prototype.demo.cards.${key}.tags`);
    return Array.isArray(tags) ? tags : [];
  }

  protected readonly protoCode = `interface Cloneable<T> {
  clone(): T;
}

class CardTemplate implements Cloneable<CardTemplate> {
  constructor(public config: CardConfig) {}

  // Deep clone: arrays and nested objects are copied.
  clone(): CardTemplate {
    return new CardTemplate({
      ...this.config,
      tags:    [...this.config.tags],
      actions: [...this.config.actions],
    });
  }
}

class PrototypeRegistry<T extends Cloneable<T>> {
  constructor(private prototypes: Record<string, T>) {}
  get(key: string): T { return this.prototypes[key]; }
  clone(key: string): T { return this.get(key).clone(); }
}

const registry = new PrototypeRegistry({
  product: new CardTemplate({ title: 'Product Card', color: '#4a90e2', /* ... */ }),
  article: new CardTemplate({ title: 'Article Card', color: '#7b68ee', /* ... */ }),
});`;

  protected readonly useCode = `// Client asks the registry for a Cloneable, not for a concrete class.
const original: Cloneable<CardTemplate> = registry.get('product');
const copy = original.clone();

// Modify the copy — the original is untouched.
copy.config.title = 'My Custom Card';
copy.config.tags.push('exclusive');

console.log(original.config.title);  // 'Product Card'  ← unchanged
console.log(copy.config.title);       // 'My Custom Card'`;
}
