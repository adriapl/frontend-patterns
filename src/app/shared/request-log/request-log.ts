import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { MockBackend } from '../../core/mock-backend';

/**
 * Muestra el tráfico del backend simulado (compartido vía el Singleton
 * MockBackend). Reutilizable en cualquier patrón que haga "peticiones".
 */
@Component({
  selector: 'app-request-log',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [TranslocoPipe],
  template: `
    <div class="rl">
      <div class="rl-head">
        <span>🛰️ {{ 'requestLog.title' | transloco }} <small>{{ 'requestLog.subtitle' | transloco }}</small></span>
        <button type="button" class="clr" (click)="backend.clearLog()">{{ 'requestLog.clear' | transloco }}</button>
      </div>
      @for (e of backend.log(); track e.id) {
        <div class="rl-row" [class.err]="!e.ok">
          <span class="m">{{ e.method }}</span>
          <span class="p">{{ e.path }}</span>
          <span class="s" [class.bad]="!e.ok">{{ e.status }}</span>
          <span class="t">{{ e.ms }} ms</span>
        </div>
      } @empty {
        <div class="empty">{{ 'requestLog.empty' | transloco }}</div>
      }
    </div>
  `,
  styles: [`
    .rl { background: #0a0e14; border: 1px solid var(--border); border-radius: 10px; overflow: hidden; max-width: 460px; }
    .rl-head { display: flex; justify-content: space-between; align-items: center; background: var(--bg-elev); border-bottom: 1px solid var(--border); padding: 0.45rem 0.75rem; font-size: 0.78rem; }
    .rl-head small { color: var(--text-dim); }
    .clr { background: transparent; border: 1px solid var(--border); color: var(--text-dim); border-radius: 6px; padding: 0.15rem 0.5rem; font-size: 0.7rem; cursor: pointer; }
    .clr:hover { color: var(--text); border-color: var(--accent); }
    .rl-row { display: grid; grid-template-columns: 44px 1fr auto auto; gap: 0.6rem; align-items: center; padding: 0.35rem 0.75rem; font-family: var(--mono); font-size: 0.76rem; border-bottom: 1px solid rgba(255,255,255,0.04); }
    .rl-row .m { color: var(--accent-2); }
    .rl-row .p { color: #d6e2f0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .rl-row .s { color: var(--good); }
    .rl-row .s.bad { color: var(--warn); }
    .rl-row.err .p { color: var(--text-dim); }
    .rl-row .t { color: var(--text-dim); }
    .empty { padding: 0.6rem 0.75rem; color: var(--text-dim); font-size: 0.8rem; }
  `],
})
export class RequestLog {
  protected readonly backend = inject(MockBackend);
}
