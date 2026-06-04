import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { OrderAction, OrderState, OrderContext, ORDER_FLOW, ORDER_STAGES } from './order-states';

@Component({
  selector: 'app-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell icon="🔄" name="State" category="De comportamiento" i18nKey="state">
      <div demo>
        <div class="progress">
          @for (s of stages; track s) {
            <div class="stage" [class.active]="s === state()" [class.past]="isPast(s)">
              <span class="dot">{{ flow[s].icon }}</span>
              <span class="lbl">{{ 'state.demo.label.' + s | transloco }}</span>
            </div>
          }
        </div>

        <div class="current" [style.border-color]="def().color">
          <span class="badge" [style.background]="def().color"
            >{{ def().icon }} {{ 'state.demo.label.' + state() | transloco }}</span
          >
          <p>{{ 'state.demo.desc.' + state() | transloco }}</p>
        </div>

        <div class="actions">
          @for (t of def().transitions; track t.to) {
            <button class="btn btn-accent" (click)="go(t.key)">
              {{ 'state.demo.action.' + t.key | transloco }} →
            </button>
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
  styles: [
    `
      .progress {
        display: flex;
        gap: 0.3rem;
        margin-bottom: 1.3rem;
        flex-wrap: wrap;
      }
      .stage {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.3rem;
        opacity: 0.4;
        flex: 1;
        min-width: 64px;
      }
      .stage.past {
        opacity: 0.7;
      }
      .stage.active {
        opacity: 1;
      }
      .dot {
        font-size: 1.4rem;
      }
      .lbl {
        font-size: 0.7rem;
        color: var(--text-dim);
        text-align: center;
      }
      .stage.active .lbl {
        color: var(--text);
        font-weight: 600;
      }
      .current {
        background: var(--bg-elev);
        border: 1px solid var(--border);
        border-left-width: 4px;
        border-radius: 10px;
        padding: 1rem 1.2rem;
        margin-bottom: 1.2rem;
        max-width: 460px;
      }
      .badge {
        color: #061018;
        font-weight: 700;
        font-size: 0.85rem;
        padding: 0.2rem 0.6rem;
        border-radius: 14px;
      }
      .current p {
        color: var(--text-dim);
        font-size: 0.9rem;
        margin: 0.6rem 0 0;
      }
      .actions {
        display: flex;
        gap: 0.5rem;
        flex-wrap: wrap;
        align-items: center;
      }
      .muted {
        color: var(--text-dim);
        font-size: 0.9rem;
      }
    `,
  ],
})
export default class StatePattern {
  private readonly order = new OrderContext();

  protected readonly flow = ORDER_FLOW;
  protected readonly stages = ORDER_STAGES;
  protected readonly state = this.order.state;

  // El contexto delega el comportamiento al objeto estado activo.
  protected readonly def = this.order.current;

  protected go(action: OrderAction): void {
    this.order.dispatch(action);
  }
  protected reset(): void {
    this.order.reset();
  }

  protected isPast(s: OrderState): boolean {
    const stages = this.stages;
    const i = stages.indexOf(s);
    const current = stages.indexOf(this.state());
    return current >= 0 && i < current;
  }

  protected readonly modelCode = `interface OrderState {
  readonly transitions: readonly Transition[];
  handle(context: OrderContext, action: OrderAction): void;
}

abstract class OrderStateBase implements OrderState {
  handle(context, action) {
    const transition = this.transitions.find(t => t.key === action);
    if (transition) context.changeState(transition.to);
  }
}

class PaidState extends OrderStateBase {
  transitions = [
    { key: 'prepare', to: 'preparando' },
    { key: 'refund', to: 'cancelado' },
  ];
}`;

  protected readonly usageCode = `class OrderContext {
  private state = signal<OrderStateId>('carrito');
  current = computed(() => ORDER_FLOW[this.state()]);

  dispatch(action: OrderAction) {
    this.current().handle(this, action);  // delega en el estado activo
  }
}

// La vista no decide transiciones: solo despacha acciones.
// @for (t of def().transitions) { <button (click)="go(t.key)"> }`;
}
