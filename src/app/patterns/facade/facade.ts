import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { CheckoutFacade } from './checkout-facade';

@Component({
  selector: 'app-facade',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, DecimalPipe, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🪟" name="Facade" category="Estructural" i18nKey="facade">

      <div demo>
        <div class="catalog">
          @for (p of facade.catalog; track p.id) {
            <div class="prod">
              <span>{{ p.name }}</span>
              <span class="price">{{ p.price }} €</span>
              <div class="qty">
                <button class="btn" (click)="facade.removeItem(p.id)">−</button>
                <span>{{ facade.cart()[p.id] ?? 0 }}</span>
                <button class="btn" (click)="facade.addItem(p.id)">+</button>
              </div>
            </div>
          }
        </div>

        <div class="summary">
          <div><span>{{ 'facade.demo.subtotal' | transloco }}</span><span>{{ facade.subtotal() | number:'1.2-2' }} €</span></div>
          <div><span>{{ 'facade.demo.shipping' | transloco }}</span><span>{{ facade.shippingCost() === 0 ? ('facade.demo.free' | transloco) : (facade.shippingCost() | number:'1.2-2') + ' €' }}</span></div>
          <div><span>{{ 'facade.demo.vat' | transloco }}</span><span>{{ facade.taxes() | number:'1.2-2' }} €</span></div>
          <div class="grand"><span>{{ 'facade.demo.total' | transloco }}</span><span>{{ facade.total() | number:'1.2-2' }} €</span></div>
          <button class="btn" (click)="facade.reset()">{{ 'facade.demo.clear' | transloco }}</button>
        </div>
      </div>

      <div code>
        <app-code-block [title]="'facade.demo.facadeTitle' | transloco" [code]="facadeCode" />
        <app-code-block [title]="'facade.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .catalog { display: flex; flex-direction: column; gap: 0.5rem; margin-bottom: 1.2rem; }
    .prod { display: grid; grid-template-columns: 1fr auto auto; align-items: center; gap: 1rem; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 8px; padding: 0.6rem 0.9rem; }
    .price { color: var(--text-dim); }
    .qty { display: flex; align-items: center; gap: 0.6rem; }
    .qty .btn { padding: 0.2rem 0.6rem; }
    .summary { background: var(--bg-elev); border: 1px solid var(--border); border-radius: 10px; padding: 1.1rem; max-width: 320px; }
    .summary > div { display: flex; justify-content: space-between; margin-bottom: 0.4rem; color: var(--text-dim); }
    .grand { color: var(--text) !important; font-weight: 700; font-size: 1.2rem; border-top: 1px solid var(--border); padding-top: 0.5rem; margin-top: 0.5rem; }
    .grand span:last-child { color: var(--good); }
  `],
})
export default class Facade {
  protected readonly facade = inject(CheckoutFacade);

  protected readonly facadeCode = `@Injectable({ providedIn: 'root' })
export class CheckoutFacade {
  private pricing = inject(PricingService);
  private shipping = inject(ShippingService);
  private tax = inject(TaxService);

  subtotal = computed(() => /* suma del carrito */);
  total = computed(() =>
    this.subtotal() + this.shipping.cost(this.subtotal())
                    + this.tax.taxFor(this.subtotal()));

  addItem(id: string) { /* … */ }   // API simple para la UI
}`;

  protected readonly usageCode = `export class CheckoutPage {
  facade = inject(CheckoutFacade);
  // La UI NO conoce pricing/shipping/tax. Solo la fachada:
  // facade.addItem('kbd');  facade.total();
}`;
}
