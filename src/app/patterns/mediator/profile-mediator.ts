import { signal, computed } from '@angular/core';

/**
 * MEDIATOR — reduce las dependencias caóticas entre objetos. En vez de que los
 * componentes se hablen directamente entre ellos, solo hablan con un mediador
 * central que coordina. Así un componente no necesita conocer a los demás:
 * notifica al mediador y éste decide qué hacer.
 */
export type FormEvent =
  | { type: 'name'; value: string }
  | { type: 'toggleDog'; value: boolean }
  | { type: 'dogName'; value: string }
  | { type: 'submit' };

export class ProfileMediator {
  // Estado de los "componentes" (el mediador es el único que los toca).
  readonly name = signal('');
  readonly hasDog = signal(false);
  readonly dogName = signal('');
  readonly log = signal<string[]>([]);

  // Reglas de coordinación, centralizadas en el mediador:
  readonly showDogName = computed(() => this.hasDog());
  readonly canSubmit = computed(
    () => this.name().trim().length > 0 && (!this.hasDog() || this.dogName().trim().length > 0),
  );

  /** Único punto de entrada: los componentes notifican, el mediador decide. */
  notify(event: FormEvent): void {
    switch (event.type) {
      case 'name':
        this.name.set(event.value);
        break;
      case 'toggleDog':
        this.hasDog.set(event.value);
        if (!event.value) this.dogName.set(''); // coordina: oculta y limpia
        this.push(`check 🐕 → ${event.value ? 'revela' : 'oculta y limpia'} el campo "nombre del perro"`);
        break;
      case 'dogName':
        this.dogName.set(event.value);
        break;
      case 'submit':
        this.push('submit → el mediador validó todo y guardó el perfil ✅');
        break;
    }
  }

  private push(line: string): void {
    this.log.update((l) => [line, ...l].slice(0, 4));
  }
}
