import { Component, ChangeDetectionStrategy, input, signal } from '@angular/core';

/**
 * Muestra un snippet de código con etiqueta de lenguaje y botón de copiar.
 * Reutilizable en todas las páginas de patrones.
 */
@Component({
  selector: 'app-code-block',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <figure class="code">
      <figcaption>
        <span class="lang">{{ lang() }}</span>
        @if (title()) {
          <span class="title">{{ title() }}</span>
        }
        <button class="copy" type="button" (click)="copy()">
          {{ copied() ? '✓ copiado' : 'copiar' }}
        </button>
      </figcaption>
      <pre><code>{{ code() }}</code></pre>
    </figure>
  `,
  styles: [`
    .code {
      margin: 1rem 0;
      border: 1px solid var(--border);
      border-radius: 10px;
      overflow: hidden;
      background: #0a0e14;
    }
    figcaption {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.4rem 0.75rem;
      background: var(--bg-elev);
      border-bottom: 1px solid var(--border);
      font-size: 0.75rem;
    }
    .lang { color: var(--accent-2); font-family: var(--mono); text-transform: uppercase; letter-spacing: 0.05em; }
    .title { color: var(--text-dim); }
    .copy {
      margin-left: auto;
      background: transparent;
      border: 1px solid var(--border);
      color: var(--text-dim);
      border-radius: 6px;
      padding: 0.2rem 0.55rem;
      font-size: 0.72rem;
    }
    .copy:hover { color: var(--text); border-color: var(--accent); }
    pre {
      margin: 0;
      padding: 1rem;
      overflow-x: auto;
      font-family: var(--mono);
      font-size: 0.83rem;
      line-height: 1.6;
      color: #d6e2f0;
    }
  `],
})
export class CodeBlock {
  readonly code = input.required<string>();
  readonly lang = input<string>('typescript');
  readonly title = input<string>('');

  protected readonly copied = signal(false);

  protected async copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.code());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 1500);
    } catch {
      /* clipboard no disponible */
    }
  }
}
