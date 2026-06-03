import { Injectable, inject, signal } from '@angular/core';
import { TranslocoService } from '@jsverse/transloco';

export interface LangOption {
  readonly code: string;
  readonly label: string;
  readonly flag: string;
}

/**
 * FACADE — oculta los detalles de Transloco tras una API mínima
 * (languages, current, use). El resto de la app no conoce TranslocoService:
 * solo habla con esta fachada, igual que el CheckoutFacade del catálogo.
 */
@Injectable({ providedIn: 'root' })
export class LanguageFacade {
  private readonly transloco = inject(TranslocoService);
  private static readonly STORAGE_KEY = 'lang';

  readonly languages: readonly LangOption[] = [
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'en', label: 'English', flag: '🇬🇧' },
  ];

  private readonly _current = signal(this.transloco.getActiveLang());
  /** Idioma activo, como signal de solo lectura. */
  readonly current = this._current.asReadonly();

  constructor() {
    const saved = localStorage.getItem(LanguageFacade.STORAGE_KEY);
    if (saved && this.languages.some((l) => l.code === saved)) {
      this.use(saved);
    }
  }

  /** Cambia el idioma en caliente y lo recuerda. */
  use(code: string): void {
    this.transloco.setActiveLang(code);
    this._current.set(code);
    localStorage.setItem(LanguageFacade.STORAGE_KEY, code);
  }
}
