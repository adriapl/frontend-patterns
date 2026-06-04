import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { AppNotification, NotificationKind, createNotification } from './notification-factory';

interface Toast extends AppNotification {
  readonly id: number;
}

@Component({
  selector: 'app-factory',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🏭" name="Factory Method" category="Creacional" i18nKey="factory">
      <div demo>
        <p class="hint" [innerHTML]="'factory.demo.hint' | transloco"></p>
        <div class="buttons">
          <button class="btn" (click)="make('success', 'factory.demo.msg.success')">
            ✅ success
          </button>
          <button class="btn" (click)="make('error', 'factory.demo.msg.error')">⛔ error</button>
          <button class="btn" (click)="make('warning', 'factory.demo.msg.warning')">
            ⚠️ warning
          </button>
          <button class="btn" (click)="make('info', 'factory.demo.msg.info')">ℹ️ info</button>
        </div>

        <div class="toasts">
          @for (t of toasts(); track t.id) {
            <div class="toast" [style.border-left-color]="t.color">
              <span class="ic">{{ t.icon }}</span>
              <div class="body">
                <strong [style.color]="t.color">{{
                  'factory.demo.title.' + t.kind | transloco
                }}</strong>
                <span>{{ t.message | transloco }}</span>
              </div>
              <button class="x" (click)="dismiss(t.id)">✕</button>
            </div>
          } @empty {
            <p class="empty">{{ 'factory.demo.empty' | transloco }}</p>
          }
        </div>
      </div>

      <div code>
        <app-code-block title="notification-factory.ts" [code]="factoryCode" />
        <app-code-block [title]="'factory.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [
    `
      .hint {
        color: var(--text-dim);
        font-size: 0.9rem;
      }
      code {
        background: var(--bg-elev-2);
        padding: 0.1rem 0.35rem;
        border-radius: 5px;
        font-family: var(--mono);
        font-size: 0.85em;
      }
      .buttons {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        margin-bottom: 1.2rem;
      }
      .toasts {
        display: flex;
        flex-direction: column;
        gap: 0.5rem;
        max-width: 420px;
      }
      .toast {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-left-width: 4px;
        border-radius: 8px;
        padding: 0.7rem 0.9rem;
      }
      .toast .ic {
        font-size: 1.3rem;
      }
      .toast .body {
        display: flex;
        flex-direction: column;
        gap: 0.1rem;
        flex: 1;
      }
      .toast .body span {
        color: var(--text-dim);
        font-size: 0.85rem;
      }
      .toast .x {
        background: transparent;
        border: none;
        color: var(--text-dim);
        cursor: pointer;
        font-size: 0.9rem;
      }
      .toast .x:hover {
        color: var(--text);
      }
      .empty {
        color: var(--text-dim);
        font-size: 0.9rem;
      }
    `,
  ],
})
export default class Factory {
  protected readonly toasts = signal<Toast[]>([]);
  private nextId = 1;

  protected make(kind: NotificationKind, message: string): void {
    // La vista solo invoca la fábrica: no hace 'new' de nada concreto.
    const notification = createNotification(kind, message);
    this.toasts.update((list) => [{ id: this.nextId++, ...notification }, ...list].slice(0, 5));
  }

  protected dismiss(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  protected readonly factoryCode = `interface AppNotification { render(): void; }

abstract class NotificationCreator {
  show(message: string) {                         // lógica común del creator
    const n = this.createNotification(message);   // ← Factory Method
    return n;
  }
  protected abstract createNotification(message: string): AppNotification;
}

class SuccessCreator extends NotificationCreator {
  protected createNotification(message: string) {
    return new SuccessNotification(message);      // producto concreto
  }
}

class ErrorCreator extends NotificationCreator {
  protected createNotification(message: string) {
    return new ErrorNotification(message);        // otro producto concreto
  }
}`;

  protected readonly usageCode = `// En el borde de la app se elige el creator concreto:
const creator: NotificationCreator = new SuccessCreator();

// El cliente trabaja con el Creator base. No instancia productos concretos.
const notification = creator.show('Pago completado');

// Añadir otro tipo = nuevo producto + nuevo creator.
// La lógica común de NotificationCreator no cambia.`;
}
