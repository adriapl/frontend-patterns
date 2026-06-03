import { Component, ChangeDetectionStrategy } from '@angular/core';
import { TranslocoPipe } from '@jsverse/transloco';
import { PatternShell } from '../../shared/pattern-shell/pattern-shell';
import { CodeBlock } from '../../shared/code-block/code-block';
import { ProfileMediator } from './profile-mediator';

@Component({
  selector: 'app-mediator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PatternShell, CodeBlock, TranslocoPipe],
  template: `
    <app-pattern-shell
      icon="🗼" name="Mediator" category="De comportamiento" i18nKey="mediator">

      <div demo>
        <p class="hint">{{ 'mediator.demo.hint' | transloco }}</p>

        <div class="form">
          <label class="field">
            <span>{{ 'mediator.demo.name' | transloco }}</span>
            <input type="text" [value]="m.name()" (input)="onName($event)" [placeholder]="'mediator.demo.namePh' | transloco" />
          </label>

          <label class="check">
            <input type="checkbox" [checked]="m.hasDog()" (change)="onDog($event)" />
            {{ 'mediator.demo.hasDog' | transloco }}
          </label>

          @if (m.showDogName()) {
            <label class="field">
              <span>{{ 'mediator.demo.dogName' | transloco }}</span>
              <input type="text" [value]="m.dogName()" (input)="onDogName($event)" [placeholder]="'mediator.demo.dogNamePh' | transloco" />
            </label>
          }

          <button class="btn btn-accent" [disabled]="!m.canSubmit()" (click)="onSubmit()">{{ 'mediator.demo.save' | transloco }}</button>
          @if (!m.canSubmit()) {
            <span class="muted">{{ 'mediator.demo.disabledHint' | transloco }}</span>
          }
        </div>

        <div class="log">
          <span class="muted">{{ 'mediator.demo.coordination' | transloco }}</span>
          @for (line of m.log(); track $index) {
            <div class="line">→ {{ line }}</div>
          } @empty {
            <div class="muted">{{ 'mediator.demo.interact' | transloco }}</div>
          }
        </div>
      </div>

      <div code>
        <app-code-block title="profile-mediator.ts" [code]="mediatorCode" />
        <app-code-block [title]="'mediator.demo.usageTitle' | transloco" [code]="usageCode" />
      </div>
    </app-pattern-shell>
  `,
  styles: [`
    .hint { color: var(--text-dim); font-size: 0.9rem; }
    .form { display: flex; flex-direction: column; gap: 0.9rem; max-width: 360px; margin-bottom: 1.3rem; background: var(--bg-elev); border: 1px solid var(--border); border-radius: 12px; padding: 1.2rem; }
    .field { display: flex; flex-direction: column; gap: 0.3rem; font-size: 0.85rem; color: var(--text-dim); }
    .field input { width: 100%; }
    .check { display: flex; align-items: center; gap: 0.5rem; font-size: 0.92rem; cursor: pointer; }
    .muted { color: var(--text-dim); font-size: 0.8rem; }
    .log { display: flex; flex-direction: column; gap: 0.3rem; max-width: 460px; }
    .line { background: var(--bg-elev); border: 1px solid var(--border); border-left: 3px solid var(--accent-2); border-radius: 6px; padding: 0.4rem 0.7rem; font-size: 0.82rem; color: var(--text-dim); }
  `],
})
export default class Mediator {
  protected readonly m = new ProfileMediator();

  protected onName(e: Event): void {
    this.m.notify({ type: 'name', value: (e.target as HTMLInputElement).value });
  }
  protected onDog(e: Event): void {
    this.m.notify({ type: 'toggleDog', value: (e.target as HTMLInputElement).checked });
  }
  protected onDogName(e: Event): void {
    this.m.notify({ type: 'dogName', value: (e.target as HTMLInputElement).value });
  }
  protected onSubmit(): void {
    this.m.notify({ type: 'submit' });
  }

  protected readonly mediatorCode = `class ProfileMediator {
  name = signal(''); hasDog = signal(false); dogName = signal('');

  // Las reglas de coordinación viven AQUÍ, centralizadas:
  showDogName = computed(() => this.hasDog());
  canSubmit = computed(() =>
    this.name().trim() && (!this.hasDog() || this.dogName().trim()));

  notify(event) {                       // único punto de entrada
    switch (event.type) {
      case 'toggleDog':
        this.hasDog.set(event.value);
        if (!event.value) this.dogName.set('');   // decide y coordina
        break;
      // …
    }
  }
}`;

  protected readonly usageCode = `// El checkbox NO conoce el campo del perro. Solo avisa al mediador:
onDog(e) { mediator.notify({ type: 'toggleDog', value: e.checked }); }

// El mediador decide revelar/limpiar el campo y habilitar el botón.
// Quita un campo del formulario y el resto sigue funcionando igual.`;
}
