import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { RequestLog } from '../../shared/request-log/request-log';
import { TranslocoPipe } from '@jsverse/transloco';
import { MockBackend } from '../../core/mock-backend';
import { Weather, adaptLegacy, adaptModern } from './weather-adapter';

type Provider = 'legacy' | 'modern';

@Component({
  selector: 'app-adapter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, RequestLog, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🔌" name="Adapter" category="Estructural" i18nKey="adapter">

      <div demo>
        <div class="switch">
          <span>{{ 'adapter.demo.provider' | transloco }}</span>
          <button class="btn" [class.btn-accent]="provider() === 'legacy'" [disabled]="loading()" (click)="load('legacy')">{{ 'adapter.demo.legacy' | transloco }}</button>
          <button class="btn" [class.btn-accent]="provider() === 'modern'" [disabled]="loading()" (click)="load('modern')">{{ 'adapter.demo.modern' | transloco }}</button>
          @if (loading()) { <span class="loading">⏳ {{ 'adapter.demo.loadingBackend' | transloco }}</span> }
        </div>

        <div class="flow">
          <div class="box raw">
            <span class="lbl">{{ 'adapter.demo.raw' | transloco }}</span>
            <pre>{{ rawJson() || '—' }}</pre>
          </div>
          <div class="adapter">🔌<br><small>adapter</small></div>
          <div class="box clean">
            <span class="lbl">{{ 'adapter.demo.internal' | transloco }}</span>
            @if (weather(); as w) {
              <div class="weather">
                <strong>{{ w.city }}</strong>
                <span class="temp">{{ w.celsius }}°C</span>
                <span>{{ w.condition }} · 💧 {{ w.humidityPct }}%</span>
              </div>
            } @else {
              <p class="muted">{{ 'adapter.demo.loading' | transloco }}</p>
            }
          </div>
        </div>
        <p class="hint" [innerHTML]="'adapter.demo.hint' | transloco"></p>

        <app-request-log />
      </div>

      <div code>
        <app-code-block title="weather-adapter.ts" [code]="adapterCode" />
        <app-code-block [title]="'adapter.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .switch { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1.2rem; flex-wrap: wrap; }
    .switch span { color: var(--text-dim); font-size: 0.9rem; }
    .loading { color: var(--accent-2); font-size: 0.85rem; }
    .flow { display: grid; grid-template-columns: 1fr auto 1fr; align-items: center; gap: 1rem; }
    @media (max-width: 640px) { .flow { grid-template-columns: 1fr; } }
    .box { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 0.9rem; }
    .lbl { display: block; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.04em; margin-bottom: 0.5rem; }
    .raw .lbl { color: var(--warn); }
    .clean .lbl { color: var(--good); }
    pre { margin: 0; font-family: var(--mono); font-size: 0.76rem; color: var(--text-dim); white-space: pre-wrap; }
    .adapter { text-align: center; font-size: 1.6rem; color: var(--accent); }
    .adapter small { font-size: 0.7rem; color: var(--text-dim); }
    .weather { display: flex; flex-direction: column; gap: 0.3rem; }
    .weather .temp { font-size: 1.8rem; color: var(--good); }
    .muted { color: var(--text-dim); }
    .hint { color: var(--text-dim); font-size: 0.9rem; margin: 1rem 0 1.2rem; }
  `],
})
export default class Adapter {
  private readonly backend = inject(MockBackend);

  protected readonly provider = signal<Provider>('legacy');
  protected readonly rawJson = signal('');
  protected readonly weather = signal<Weather | null>(null);
  protected readonly loading = signal(false);

  constructor() {
    this.load('legacy');
  }

  protected async load(provider: Provider): Promise<void> {
    this.provider.set(provider);
    this.loading.set(true);
    this.weather.set(null);

    try {
      // La respuesta cruda llega del backend en el formato de cada proveedor…
      if (provider === 'legacy') {
        const raw = await this.backend.getWeatherLegacy('Sevilla');
        this.rawJson.set(JSON.stringify(raw, null, 2));
        this.weather.set(adaptLegacy(raw)); // …y el adapter la traduce a Weather
      } else {
        const raw = await this.backend.getWeatherModern('Sevilla');
        this.rawJson.set(JSON.stringify(raw, null, 2));
        this.weather.set(adaptModern(raw));
      }
    } finally {
      this.loading.set(false); // se libera aunque el backend falle
    }
  }

  protected readonly adapterCode = `export interface Weather {        // modelo interno único
  city: string; celsius: number; condition: string; humidityPct: number;
}

// Proveedor A: Fahrenheit + snake_case + "30%"
export function adaptLegacy(r: LegacyWeatherPayload): Weather {
  return {
    city: r.location_name,
    celsius: Math.round((r.temp_f - 32) * 5 / 9),
    condition: r.weather_state,
    humidityPct: parseInt(r.humidity, 10),
  };
}

// Proveedor B: Celsius pero con otra forma anidada
export function adaptModern(r: ModernWeatherPayload): Weather {
  return { city: r.data.name, celsius: r.data.temperature.c,
           condition: r.data.sky, humidityPct: r.data.rh };
}`;

  protected readonly usageCode = `// La UI nunca toca el formato externo: pide al backend y adapta.
const raw = await backend.getWeatherLegacy('Sevilla'); // respuesta cruda
const weather: Weather = adaptLegacy(raw);              // modelo interno

// Añadir un proveedor nuevo = un adapter nuevo. La UI no cambia.`;
}
