import { Component, ChangeDetectionStrategy, input } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';

/**
 * Layout común de toda página de patrón:
 * cabecera + explicación llana + problema/solución + analogía + cuándo usarlo
 * + ventajas/contras + estructura/implementación/relaciones, y la zona de demo
 * + código proyectada (<ng-content>).
 *
 * Si se pasa `i18nKey`, el shell resuelve toda la prosa desde Transloco
 * (`<key>.intent`, `<key>.problem`, … `<key>.whenToUse`), así cada patrón
 * solo necesita una línea para quedar bilingüe. Si no, usa los inputs directos.
 */
@Component({
  selector: 'app-pattern-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    @let k = i18nKey();
    <article>
      <header>
        <div class="title-row">
          <span class="icon">{{ icon() }}</span>
          <h1>{{ name() }}</h1>
          <span class="tag">{{ 'categories.' + category() | transloco }}</span>
        </div>
        <p class="intent">{{ k ? (k + '.intent' | transloco) : intent() }}</p>
      </header>

      @let plainText = k ? (k + '.plain' | transloco) : plain();
      @if (plainText) {
        <aside class="plain">
          <span class="plain-label">{{ 'shell.plain' | transloco }}</span>
          <p>{{ plainText }}</p>
        </aside>
      }

      <section class="grid">
        <div class="card">
          <h3>{{ 'shell.problem' | transloco }}</h3>
          <p>{{ k ? (k + '.problem' | transloco) : problem() }}</p>
        </div>
        <div class="card">
          <h3>{{ 'shell.solution' | transloco }}</h3>
          <p>{{ k ? (k + '.solution' | transloco) : solution() }}</p>
        </div>
      </section>

      @let analogyText = k ? (k + '.analogy' | transloco) : analogy();
      @if (analogyText) {
        <aside class="analogy">
          <h3>{{ 'shell.analogy' | transloco }}</h3>
          <p>{{ analogyText }}</p>
        </aside>
      }

      @let whenList = k ? (k + '.whenToUse' | transloco) : whenToUse();
      @if (isArray(whenList) && $any(whenList).length) {
        <section class="when">
          <h3>{{ 'shell.whenToUse' | transloco }}</h3>
          <ul>
            @for (w of $any(whenList); track w) {
              <li>{{ w }}</li>
            }
          </ul>
        </section>
      }

      @let prosList = k ? (k + '.pros' | transloco) : pros();
      @let consList = k ? (k + '.cons' | transloco) : cons();
      @if (
        (isArray(prosList) && $any(prosList).length) || (isArray(consList) && $any(consList).length)
      ) {
        <section class="tradeoffs">
          @if (isArray(prosList) && $any(prosList).length) {
            <div class="t pros">
              <h3>{{ 'shell.pros' | transloco }}</h3>
              <ul>
                @for (p of $any(prosList); track p) {
                  <li>{{ p }}</li>
                }
              </ul>
            </div>
          }
          @if (isArray(consList) && $any(consList).length) {
            <div class="t cons">
              <h3>{{ 'shell.cons' | transloco }}</h3>
              <ul>
                @for (c of $any(consList); track c) {
                  <li>{{ c }}</li>
                }
              </ul>
            </div>
          }
        </section>
      }

      @let structureList = k ? (k + '.structure' | transloco) : structure();
      @if (isArray(structureList) && $any(structureList).length) {
        <section class="catalog-section">
          <h3>{{ 'shell.structure' | transloco }}</h3>
          <ul>
            @for (item of $any(structureList); track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </section>
      }

      @let implementationList = k ? (k + '.implementation' | transloco) : implementation();
      @if (isArray(implementationList) && $any(implementationList).length) {
        <section class="catalog-section">
          <h3>{{ 'shell.implementation' | transloco }}</h3>
          <ol>
            @for (item of $any(implementationList); track item) {
              <li>{{ item }}</li>
            }
          </ol>
        </section>
      }

      @let avoidList = k ? (k + '.avoid' | transloco) : avoid();
      @if (isArray(avoidList) && $any(avoidList).length) {
        <section class="catalog-section warning">
          <h3>{{ 'shell.avoid' | transloco }}</h3>
          <ul>
            @for (item of $any(avoidList); track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </section>
      }

      @let relationsList = k ? (k + '.relations' | transloco) : relations();
      @if (isArray(relationsList) && $any(relationsList).length) {
        <section class="catalog-section">
          <h3>{{ 'shell.relations' | transloco }}</h3>
          <ul>
            @for (item of $any(relationsList); track item) {
              <li>{{ item }}</li>
            }
          </ul>
        </section>
      }

      <section class="demo">
        <h2>{{ 'shell.demo' | transloco }}</h2>
        <ng-content select="[demo]"></ng-content>
      </section>

      <section class="code">
        <h2>{{ 'shell.code' | transloco }}</h2>
        <ng-content select="[code]"></ng-content>
      </section>
    </article>
  `,
  styles: [
    `
      article {
        max-width: 880px;
      }
      header {
        margin-bottom: 1.2rem;
      }
      .title-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      .icon {
        font-size: 2rem;
      }
      h1 {
        margin: 0;
        font-size: 1.9rem;
      }
      .intent {
        color: var(--text-dim);
        font-size: 1.05rem;
        margin: 0.6rem 0 0;
      }

      .plain {
        display: block;
        background: linear-gradient(180deg, rgba(108, 168, 255, 0.1), rgba(108, 168, 255, 0.03));
        border: 1px solid var(--accent);
        border-radius: var(--radius);
        padding: 0.9rem 1.1rem;
        margin-bottom: 1.5rem;
      }
      .plain-label {
        font-size: 0.72rem;
        font-weight: 700;
        color: var(--accent);
        text-transform: uppercase;
        letter-spacing: 0.06em;
      }
      .plain p {
        margin: 0.35rem 0 0;
        font-size: 1.02rem;
        line-height: 1.55;
      }

      .grid {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }
      @media (max-width: 640px) {
        .grid {
          grid-template-columns: 1fr;
        }
      }
      .card {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 1rem 1.1rem;
      }
      .card h3 {
        margin: 0 0 0.4rem;
        font-size: 0.95rem;
      }
      .card p {
        margin: 0;
        color: var(--text-dim);
        font-size: 0.92rem;
      }

      .analogy {
        display: block;
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-left: 4px solid var(--accent-2);
        border-radius: var(--radius);
        padding: 0.9rem 1.1rem;
        margin-bottom: 1.5rem;
      }
      .analogy h3 {
        margin: 0 0 0.4rem;
        font-size: 0.95rem;
      }
      .analogy p {
        margin: 0;
        color: var(--text-dim);
        font-size: 0.95rem;
        line-height: 1.55;
        font-style: italic;
      }

      .when {
        margin-bottom: 1.5rem;
      }
      .when h3 {
        font-size: 0.95rem;
        margin: 0 0 0.5rem;
      }
      .when ul {
        margin: 0;
        padding-left: 1.2rem;
      }
      .when li {
        color: var(--text-dim);
        font-size: 0.92rem;
        margin-bottom: 0.3rem;
      }

      .tradeoffs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 1rem;
        margin-bottom: 1.5rem;
      }
      @media (max-width: 640px) {
        .tradeoffs {
          grid-template-columns: 1fr;
        }
      }
      .t {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 0.8rem 1rem;
      }
      .t h3 {
        margin: 0 0 0.45rem;
        font-size: 0.9rem;
      }
      .t ul {
        margin: 0;
        padding-left: 1.1rem;
      }
      .t li {
        font-size: 0.88rem;
        margin-bottom: 0.3rem;
        color: var(--text-dim);
      }
      .pros {
        border-left: 3px solid var(--good);
      }
      .cons {
        border-left: 3px solid #e0a83a;
      }

      .catalog-section {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-radius: var(--radius);
        padding: 0.9rem 1.1rem;
        margin-bottom: 1rem;
      }
      .catalog-section.warning {
        border-left: 3px solid var(--warn);
      }
      .catalog-section h3 {
        margin: 0 0 0.5rem;
        font-size: 0.95rem;
      }
      .catalog-section ul,
      .catalog-section ol {
        margin: 0;
        padding-left: 1.2rem;
      }
      .catalog-section li {
        color: var(--text-dim);
        font-size: 0.9rem;
        margin-bottom: 0.35rem;
      }

      .demo,
      .code {
        margin-bottom: 2.5rem;
      }
      h2 {
        font-size: 1.15rem;
        border-bottom: 1px solid var(--border);
        padding-bottom: 0.4rem;
        margin-bottom: 1rem;
      }
    `,
  ],
})
export class PatternShell {
  readonly icon = input.required<string>();
  readonly name = input.required<string>();
  /** Categoría en su forma canónica (es); el shell la traduce vía categories.*. */
  readonly category = input.required<string>();

  /** Si se indica, la prosa se resuelve desde Transloco con este prefijo. */
  readonly i18nKey = input<string>('');

  /** Inputs directos (fallback cuando no hay i18nKey). */
  readonly intent = input<string>('');
  readonly problem = input<string>('');
  readonly solution = input<string>('');
  readonly plain = input<string>('');
  readonly analogy = input<string>('');
  readonly whenToUse = input<readonly string[]>([]);
  readonly pros = input<readonly string[]>([]);
  readonly cons = input<readonly string[]>([]);
  readonly structure = input<readonly string[]>([]);
  readonly implementation = input<readonly string[]>([]);
  readonly avoid = input<readonly string[]>([]);
  readonly relations = input<readonly string[]>([]);

  /** Helper para plantilla: el pipe devuelve la clave (string) hasta que carga. */
  protected readonly isArray = Array.isArray;
}
