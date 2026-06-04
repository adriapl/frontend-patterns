import { Component, ChangeDetectionStrategy, signal, inject } from '@angular/core';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { RequestLog } from '../../shared/request-log/request-log';
import { TranslocoPipe } from '@jsverse/transloco';
import { MockBackend } from '../../core/mock-backend';
import { UserApi, BackendUserApi, CachingUserApi } from './user-api';

interface FetchLog {
  readonly id: number;
  readonly source: 'red' | 'caché';
  readonly ms: number;
}

@Component({
  selector: 'app-proxy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, RequestLog, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🛡️" name="Proxy" category="Estructural" i18nKey="proxy">

      <div demo>
        <p class="hint" [innerHTML]="'proxy.demo.hint' | transloco"></p>

        <div class="buttons">
          @for (id of ids; track id) {
            <button class="btn" [disabled]="loading()" (click)="load(id)">
              👤 {{ 'proxy.demo.user' | transloco }} {{ id }} @if (proxy.has(id)) { <small>· {{ 'proxy.demo.cached' | transloco }}</small> }
            </button>
          }
          <button class="btn" (click)="clear()">🧹 {{ 'proxy.demo.clearCache' | transloco }}</button>
        </div>

        <div class="status">
          <span class="muted">{{ 'proxy.demo.realTrips' | transloco }}</span>
          <strong class="calls">{{ realCalls() }}</strong>
          @if (loading()) { <span class="loading">⏳ {{ 'proxy.demo.loadingNet' | transloco }}</span> }
        </div>

        <div class="log">
          @for (l of log(); track $index) {
            <div class="row" [class.cache]="l.source === 'caché'">
              <span>👤 #{{ l.id }}</span>
              <span class="src">{{ (l.source === 'caché' ? 'proxy.demo.cache' : 'proxy.demo.network') | transloco }}</span>
              <span class="ms">{{ l.ms }} ms</span>
            </div>
          } @empty {
            <p class="muted">{{ 'requestLog.empty' | transloco }}</p>
          }
        </div>

        <app-request-log />
      </div>

      <div code>
        <app-code-block title="user-api.ts" [code]="proxyCode" />
        <app-code-block [title]="'proxy.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    code { background: var(--bg-elev-2); padding: 0.1rem 0.35rem; border-radius: 5px; font-family: var(--mono); font-size: 0.85em; }
    .buttons { display: flex; gap: 0.5rem; flex-wrap: wrap; margin-bottom: 1rem; }
    .buttons small { color: var(--accent); }
    .status { display: flex; align-items: center; gap: 0.6rem; margin-bottom: 1rem; }
    .muted { color: var(--text-dim); font-size: 0.85rem; }
    .calls { font-family: var(--mono); font-size: 1.3rem; color: var(--warn); }
    .loading { color: var(--accent-2); font-size: 0.85rem; }
    .log { display: flex; flex-direction: column; gap: 0.35rem; max-width: 340px; }
    .row { display: flex; justify-content: space-between; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.4rem 0.7rem; font-size: 0.85rem; }
    .row.cache { border-color: var(--accent); }
    .src { color: var(--text-dim); }
    .ms { font-family: var(--mono); color: var(--text-dim); }
  `],
})
export default class Proxy {
  protected readonly ids = [1, 2, 3];

  private readonly backend = inject(MockBackend);
  private readonly real = new BackendUserApi(this.backend);
  protected readonly proxy = new CachingUserApi(this.real); // el cliente usa el proxy
  private readonly api: UserApi = this.proxy;

  protected readonly loading = signal(false);
  protected readonly log = signal<FetchLog[]>([]);
  protected readonly realCalls = signal(0);

  protected async load(id: number): Promise<void> {
    this.loading.set(true);
    const t0 = performance.now();
    try {
      await this.api.fetchUser(id); // misma llamada, pase por caché o por red
      const ms = Math.round(performance.now() - t0);
      this.realCalls.set(this.real.calls);
      const source: FetchLog['source'] = ms < 80 ? 'caché' : 'red';
      this.log.update((l) => [{ id, source, ms }, ...l].slice(0, 6));
    } finally {
      this.loading.set(false); // se libera aunque el backend falle
    }
  }

  protected clear(): void {
    this.proxy.clear();
    this.log.update((l) => [...l]); // refresca los badges "en caché"
  }

  protected readonly proxyCode = `interface UserApi { fetchUser(id: number): Promise<string>; }

class BackendUserApi implements UserApi {         // servicio real (va a la red)
  async fetchUser(id) { return this.backend.getUser(id); }  // ≈700 ms
}

class CachingUserApi implements UserApi {         // ← proxy, misma interfaz
  private cache = new Map();
  constructor(private real: UserApi) {}
  async fetchUser(id) {
    if (this.cache.has(id)) return this.cache.get(id);  // corta: no toca el real
    const data = await this.real.fetchUser(id);          // si no, delega
    this.cache.set(id, data);
    return data;
  }
}`;

  protected readonly usageCode = `// El cliente pide un UserApi; le da igual si es el real o el proxy
const api: UserApi = new CachingUserApi(new RealUserApi());

await api.fetchUser(1);   // 1ª vez → red (~700 ms)
await api.fetchUser(1);   // 2ª vez → caché (instantáneo, 0 viajes a red)`;
}
