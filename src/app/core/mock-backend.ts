import { Injectable, signal } from '@angular/core';

/**
 * BACKEND SIMULADO — un "servidor" en memoria que imita peticiones reales:
 * latencia variable, errores ocasionales y un log de tráfico observable.
 * Es un servicio `providedIn: 'root'` (un Singleton), así que todos los
 * patrones comparten el MISMO backend y el MISMO log de red.
 *
 * No hay servidor de verdad: la app sigue siendo 100% estática.
 */
export interface RequestLogEntry {
  readonly id: number;
  readonly method: string;
  readonly path: string;
  readonly status: number;
  readonly ms: number;
  readonly ok: boolean;
}

export interface User {
  readonly id: number;
  readonly name: string;
  readonly role: string;
  readonly email: string;
}

/* Respuestas crudas del proveedor meteorológico (dos formatos incompatibles). */
export interface LegacyWeatherPayload {
  location_name: string;
  temp_f: number;
  weather_state: string;
  humidity: string; // p. ej. "30%"
}
export interface ModernWeatherPayload {
  data: { name: string; temperature: { c: number }; sky: string; rh: number };
}

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const delay = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

@Injectable({ providedIn: 'root' })
export class MockBackend {
  /** Latencia base (ms). Se le añade un jitter aleatorio. */
  latencyMs = 700;
  /** Probabilidad de error 500 simulado, de 0 a 1. */
  errorRate = 0;

  private readonly _log = signal<RequestLogEntry[]>([]);
  /** Log de tráfico, observable por cualquier patrón (p. ej. <app-request-log>). */
  readonly log = this._log.asReadonly();
  private nextId = 1;

  clearLog(): void {
    this._log.set([]);
  }

  // ---- "Endpoints" ----

  private readonly users: readonly User[] = [
    { id: 1, name: 'Ada Lovelace', role: 'Backend', email: 'ada@dev.io' },
    { id: 2, name: 'Grace Hopper', role: 'Arquitecta', email: 'grace@dev.io' },
    { id: 3, name: 'Linus Torvalds', role: 'Kernel', email: 'linus@dev.io' },
    { id: 4, name: 'Margaret Hamilton', role: 'Software', email: 'margaret@dev.io' },
  ];

  getUser(id: number): Promise<User> {
    return this.send('GET', `/users/${id}`, () => {
      const user = this.users.find((u) => u.id === id);
      if (!user) throw new HttpError(404, 'Usuario no encontrado');
      return { ...user };
    });
  }

  getUsers(): Promise<User[]> {
    return this.send('GET', '/users', () => this.users.map((u) => ({ ...u })));
  }

  getWeatherLegacy(city: string): Promise<LegacyWeatherPayload> {
    return this.send('GET', `/legacy/weather?city=${city}`, () => ({
      location_name: city,
      temp_f: 95,
      weather_state: 'Soleado',
      humidity: '30%',
    }));
  }

  getWeatherModern(city: string): Promise<ModernWeatherPayload> {
    return this.send('GET', `/v2/weather/${city}`, () => ({
      data: { name: city, temperature: { c: 35 }, sky: 'Soleado', rh: 30 },
    }));
  }

  // ---- Núcleo: latencia + posible error + log ----

  private async send<T>(method: string, path: string, resolve: () => T): Promise<T> {
    const id = this.nextId++;
    const ms = Math.round(this.latencyMs * (0.6 + Math.random() * 0.6));
    await delay(ms);

    if (Math.random() < this.errorRate) {
      this.record(id, method, path, 500, ms, false);
      throw new HttpError(500, 'Error del servidor (simulado)');
    }
    try {
      const data = resolve();
      this.record(id, method, path, 200, ms, true);
      return data;
    } catch (err) {
      const status = err instanceof HttpError ? err.status : 500;
      this.record(id, method, path, status, ms, false);
      throw err;
    }
  }

  private record(id: number, method: string, path: string, status: number, ms: number, ok: boolean): void {
    this._log.update((l) => [{ id, method, path, status, ms, ok }, ...l].slice(0, 8));
  }
}
