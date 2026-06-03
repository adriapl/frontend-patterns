import { Component, ChangeDetectionStrategy, signal, computed } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { OrderState, ORDER_FLOW, ORDER_STAGES } from './order-states';

@Component({
  selector: 'app-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🔄" name="State" category="De comportamiento" i18nKey="state">

      <div demo>
        <div class="progress">
          @for (s of stages; track s) {
            <div class="stage" [class.active]="s === state()" [class.past]="isPast(s)">
              <span class="dot">{{ flow[s].icon }}</span>
              <span class="lbl">{{ ('state.demo.label.' + s) | transloco }}</span>
            </div>
          }
        </div>

        <div class="current" [style.border-color]="def().color">
          <span class="badge" [style.background]="def().color">{{ def().icon }} {{ ('state.demo.label.' + state()) | transloco }}</span>
          <p>{{ ('state.demo.desc.' + state()) | transloco }}</p>
        </div>

        <div class="actions">
          @for (t of def().transitions; track t.to) {
            <button class="btn btn-accent" (click)="go(t.to)">{{ ('state.demo.action.' + t.key) | transloco }} →</button>
          } @empty {
            <span class="muted">{{ 'state.demo.finalState' | transloco }} </span>
          }
          <button class="btn" (click)="reset()">↺ {{ 'state.demo.reset' | transloco }}</button>
        </div>
      </div>

      <div code>
        <app-code-block title="order-states.ts" [code]="modelCode" />
        <app-code-block [title]="'state.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .progress { display: flex; gap: 0.3rem; margin-bottom: 1.3rem; flex-wrap: wrap; }
    .stage { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; opacity: 0.4; flex: 1; min-width: 64px; }
    .stage.past { opacity: 0.7; }
    .stage.active { opacity: 1; }
    .dot { font-size: 1.4rem; }
    .lbl { font-size: 0.7rem; color: var(--text-dim); text-align: center; }
    .stage.active .lbl { color: var(--text); font-weight: 600; }
    .current { background: var(--bg-elev); border: 1px solid var(--border); border-left-width: 4px; border-radius: 10px; padding: 1rem 1.2rem; margin-bottom: 1.2rem; max-width: 460px; }
    .badge { color: #061018; font-weight: 700; font-size: 0.85rem; padding: 0.2rem 0.6rem; border-radius: 14px; }
    .current p { color: var(--text-dim); font-size: 0.9rem; margin: 0.6rem 0 0; }
    .actions { display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; }
    .muted { color: var(--text-dim); font-size: 0.9rem; }
  `],
})
export default class StatePattern {
  protected readonly flow = ORDER_FLOW;
  protected readonly stages = ORDER_STAGES;
  protected readonly state = signal<OrderState>('carrito');

  // El comportamiento (acciones, color, texto) sale del estado actual.
  protected readonly def = computed(() => ORDER_FLOW[this.state()]);

  protected go(to: OrderState): void {
    this.state.set(to);
  }
  protected reset(): void {
    this.state.set('carrito');
  }

  protected isPast(s: OrderState): boolean {
    const stages = this.stages;
    const i = stages.indexOf(s);
    const current = stages.indexOf(this.state());
    return current >= 0 && i < current;
  }

  protected readonly modelCode = `const ORDER_FLOW: Record<OrderState, StateDef> = {
  carrito: { icon: '🛒', transitions: [
    { label: 'Pagar', to: 'pagado' }, { label: 'Vaciar', to: 'cancelado' },
  ]},
  pagado:  { icon: '💳', transitions: [
    { label: 'Preparar', to: 'preparando' }, { label: 'Reembolsar', to: 'cancelado' },
  ]},
  entregado: { icon: '✅', transitions: [] },   // estado final: sin acciones
};`;

  protected readonly usageCode = `state = signal<OrderState>('carrito');
def = computed(() => ORDER_FLOW[this.state()]);  // el estado se describe solo

// La plantilla solo recorre def().transitions — cero if por estado:
// @for (t of def().transitions) { <button (click)="go(t.to)"> }`;
}
