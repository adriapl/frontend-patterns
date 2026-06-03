import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { RequestCtx, HandlerResult, TraceStep, buildChain } from './handlers';

@Component({
  selector: 'app-chain-of-responsibility',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="⛓️" name="Chain of Responsibility" category="De comportamiento" i18nKey="chain-of-responsibility">

      <div demo>
        <p class="hint" [innerHTML]="'chain-of-responsibility.demo.hint' | transloco"></p>
        <div class="toggles">
          <label><input type="checkbox" [checked]="ctx().authenticated" (change)="set('authenticated', $event)" /> {{ 'chain-of-responsibility.demo.toggle.authenticated' | transloco }}</label>
          <label><input type="checkbox" [checked]="ctx().validData" (change)="set('validData', $event)" /> {{ 'chain-of-responsibility.demo.toggle.validData' | transloco }}</label>
          <label><input type="checkbox" [checked]="ctx().underRateLimit" (change)="set('underRateLimit', $event)" /> {{ 'chain-of-responsibility.demo.toggle.rate' | transloco }}</label>
          <label><input type="checkbox" [checked]="ctx().cached" (change)="set('cached', $event)" /> {{ 'chain-of-responsibility.demo.toggle.cached' | transloco }}</label>
        </div>

        <button class="btn btn-accent" (click)="send()">{{ 'chain-of-responsibility.demo.send' | transloco }}</button>

        @if (result(); as r) {
          <div class="trace">
            @for (step of trace(); track $index) {
              <div class="step" [class.cut]="step.outcome === 'corta'">
                <span class="dot">{{ step.outcome === 'pasa' ? '✅' : '⛔' }}</span>
                <span class="hname">{{ step.handler }}</span>
                <span class="note">{{ (step.outcome === 'pasa' ? 'chain-of-responsibility.demo.passes' : 'chain-of-responsibility.demo.stops') | transloco }} {{ step.note }}</span>
              </div>
            }
          </div>
          <div class="final" [style.border-color]="r.ok ? 'var(--good)' : 'var(--warn)'">
            <strong [style.color]="r.ok ? 'var(--good)' : 'var(--warn)'">{{ r.status }}</strong>
            <span>{{ r.message }}</span>
          </div>
        }
      </div>

      <div code>
        <app-code-block title="handlers.ts" [code]="handlerCode" />
        <app-code-block [title]="'chain-of-responsibility.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    .toggles { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1rem; }
    .toggles label { display: flex; align-items: center; gap: 0.5rem; font-size: 0.92rem; cursor: pointer; }
    .trace { margin: 1.2rem 0 0.8rem; display: flex; flex-direction: column; gap: 0.3rem; }
    .step { display: flex; align-items: center; gap: 0.6rem; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.45rem 0.7rem; font-size: 0.88rem; }
    .step.cut { border-color: var(--warn); }
    .hname { font-weight: 600; min-width: 140px; }
    .note { color: var(--text-dim); font-size: 0.82rem; }
    .final { display: flex; align-items: center; gap: 0.8rem; background: var(--bg-elev); border: 1px solid var(--border); border-left-width: 4px; border-radius: 8px; padding: 0.7rem 1rem; max-width: 460px; }
    .final strong { font-family: var(--mono); font-size: 1.2rem; }
    .final span { color: var(--text-dim); font-size: 0.9rem; }
  `],
})
export default class ChainOfResponsibility {
  protected readonly ctx = signal<RequestCtx>({
    authenticated: true,
    validData: true,
    underRateLimit: true,
    cached: false,
  });
  protected readonly trace = signal<TraceStep[]>([]);
  protected readonly result = signal<HandlerResult | null>(null);

  protected set(key: keyof RequestCtx, e: Event): void {
    const checked = (e.target as HTMLInputElement).checked;
    this.ctx.update((c) => ({ ...c, [key]: checked }));
  }

  protected send(): void {
    const steps: TraceStep[] = [];
    const chain = buildChain();
    const res = chain.handle(this.ctx(), steps); // recorre la cadena
    this.trace.set(steps);
    this.result.set(res);
  }

  protected readonly handlerCode = `abstract class Handler {
  private next?: Handler;
  setNext(h: Handler) { this.next = h; return h; }   // encadenar

  handle(ctx, trace): Result {
    const blocked = this.check(ctx);
    if (blocked) return blocked;            // procesa y CORTA
    return this.next                         // o PASA al siguiente
      ? this.next.handle(ctx, trace)
      : { status: '200', ok: true };         // fin de la cadena
  }
  protected abstract check(ctx): Result | null;
}

class AuthHandler extends Handler {
  check(ctx) { return ctx.authenticated ? null : { status: '401', ok: false }; }
}`;

  protected readonly usageCode = `// Montar la cadena = enlazar eslabones en orden
const chain = new AuthHandler();
chain.setNext(new ValidationHandler())
     .setNext(new RateLimitHandler())
     .setNext(new CacheHandler());

// Enviar: la petición viaja sola hasta que alguien la atiende
const result = chain.handle(request, trace);`;
}
