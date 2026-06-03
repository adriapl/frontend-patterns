import { Component, ChangeDetectionStrategy, signal, computed, effect, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject, scan } from 'rxjs';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { TranslocoPipe, TranslocoService } from '@jsverse/transloco';

@Component({
  selector: 'app-observer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="📡" name="Observer" category="De comportamiento" i18nKey="observer">

      <div demo>
        <div class="producer">
          <button class="btn btn-accent" (click)="emit()">{{ 'observer.demo.emit' | transloco }}</button>
          <span class="muted">{{ 'observer.demo.emissions' | transloco }} {{ emissionCount() }}</span>
        </div>

        <div class="observers">
          <!-- Observador 1: Signal -->
          <div class="obs">
            <span class="kind">Observer (Signal)</span>
            <strong class="big">{{ lastReading() ?? '—' }}°C</strong>
            <small>{{ 'observer.demo.small1' | transloco }}</small>
          </div>
          <!-- Observador 2: derivado -->
          <div class="obs">
            <span class="kind">Observer (computed)</span>
            <strong class="big" [style.color]="statusColor()">{{ ('observer.demo.status.' + status()) | transloco }}</strong>
            <small>{{ 'observer.demo.small2' | transloco }}</small>
          </div>
          <!-- Observador 3: RxJS -->
          <div class="obs">
            <span class="kind">Observer (RxJS)</span>
            <strong class="big">{{ rxAverage()?.toFixed(1) ?? '—' }}°C</strong>
            <small>{{ 'observer.demo.small3' | transloco }}</small>
          </div>
        </div>

        <pre class="log">{{ log().join('\n') || ('observer.demo.logEmpty' | transloco) }}</pre>
      </div>

      <div code>
        <app-code-block [title]="'observer.demo.signalTitle' | transloco" [code]="signalCode" />
        <app-code-block [title]="'observer.demo.rxTitle' | transloco" [code]="rxCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .producer { display: flex; align-items: center; gap: 1rem; margin-bottom: 1.2rem; }
    .muted { color: var(--text-dim); font-size: 0.85rem; }
    .observers { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1rem; margin-bottom: 1rem; }
    @media (max-width: 640px) { .observers { grid-template-columns: 1fr; } }
    .obs { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 1rem; text-align: center; }
    .kind { display: block; font-size: 0.7rem; color: var(--accent-2); text-transform: uppercase; letter-spacing: 0.05em; }
    .big { display: block; font-size: 1.8rem; margin: 0.4rem 0; }
    .obs small { color: var(--text-dim); font-size: 0.75rem; }
    .log { background: #0a0e14; border: 1px solid var(--border); border-radius: 8px; padding: 0.8rem; font-family: var(--mono); font-size: 0.78rem; color: var(--text-dim); min-height: 3rem; white-space: pre-wrap; }
  `],
})
export default class Observer {
  // --- Productor / sujeto observable (Signal) ---
  protected readonly lastReading = signal<number | null>(null);
  protected readonly emissionCount = signal(0);
  protected readonly log = signal<string[]>([]);
  private readonly t = inject(TranslocoService);

  // --- Observadores derivados (computed) ---
  protected readonly status = computed(() => {
    const t = this.lastReading();
    if (t === null) return 'noData';
    return t > 30 ? 'hot' : t < 10 ? 'cold' : 'ok';
  });
  protected readonly statusColor = computed(() => {
    const t = this.lastReading();
    if (t === null) return 'var(--text-dim)';
    return t > 30 ? 'var(--warn)' : t < 10 ? 'var(--accent)' : 'var(--good)';
  });

  // --- Observador vía RxJS ---
  private readonly readings$ = new Subject<number>();
  private readonly average$ = this.readings$.pipe(
    scan<number, { sum: number; n: number }>((acc, v) => ({ sum: acc.sum + v, n: acc.n + 1 }), { sum: 0, n: 0 }),
  );
  protected readonly rxAverage = computed(() => {
    const a = this.avgState();
    return a && a.n ? a.sum / a.n : null;
  });
  private readonly avgState = toSignal(this.average$);

  constructor() {
    // Un effect ES un observador: re-ejecuta cuando cambian las señales que lee.
    effect(() => {
      const t = this.lastReading();
      if (t !== null) {
        this.log.update((l) => [`effect → lectura ${t}°C, estado: ${this.t.translate('observer.demo.status.' + this.status())}`, ...l].slice(0, 5));
      }
    });
  }

  protected emit(): void {
    const reading = Math.round((Math.random() * 40) * 10) / 10;
    this.lastReading.set(reading); // notifica a los observadores Signal
    this.readings$.next(reading);  // notifica a los observadores RxJS
    this.emissionCount.update((n) => n + 1);
  }

  protected readonly signalCode = `// Productor
lastReading = signal<number | null>(null);

// Observadores: se recalculan solos al cambiar la señal
status = computed(() => {
  const t = this.lastReading();
  return t > 30 ? 'CALIENTE' : t < 10 ? 'FRÍO' : 'OK';
});

// effect() también observa y reacciona a efectos secundarios
effect(() => console.log('nueva lectura:', this.lastReading()));

emit() { this.lastReading.set(nuevaTemp); } // un solo cambio notifica a todos`;

  protected readonly rxCode = `private readings$ = new Subject<number>();

// Observador: media móvil derivada del stream
average$ = this.readings$.pipe(
  scan((acc, v) => ({ sum: acc.sum + v, n: acc.n + 1 }), { sum: 0, n: 0 })
);
avgState = toSignal(this.average$);   // puente RxJS → Signal

emit() { this.readings$.next(nuevaTemp); } // .next() empuja a los suscriptores`;
}
