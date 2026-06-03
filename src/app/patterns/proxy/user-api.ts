import { MockBackend } from '../../core/mock-backend';

/**
 * PROXY — un objeto sustituto con la MISMA interfaz que el real, que controla
 * el acceso a éste. Puede hacer algo antes/después de delegar: caché, carga
 * perezosa, control de acceso, logging… sin que el cliente ni el objeto real
 * se enteren de que hay un intermediario.
 */
export interface UserApi {
  fetchUser(id: number): Promise<string>;
}

/** El servicio real: habla con el backend simulado (peticiones lentas). */
export class BackendUserApi implements UserApi {
  /** Nº de viajes reales a la red. El proxy intentará reducirlo. */
  calls = 0;

  constructor(private readonly backend: MockBackend) {}

  async fetchUser(id: number): Promise<string> {
    this.calls++;
    const user = await this.backend.getUser(id); // GET /users/:id (≈700 ms)
    return `📦 ${user.name} · ${user.role}`;
  }
}

/** El proxy: misma interfaz que el real, pero cachea resultados. */
export class CachingUserApi implements UserApi {
  private readonly cache = new Map<number, string>();

  constructor(private readonly real: UserApi) {}

  async fetchUser(id: number): Promise<string> {
    const cached = this.cache.get(id);
    if (cached) return cached; // corta aquí: NO llega al servicio real ni a la red

    const data = await this.real.fetchUser(id); // delega en el real
    this.cache.set(id, data);
    return data;
  }

  clear(): void {
    this.cache.clear();
  }

  has(id: number): boolean {
    return this.cache.has(id);
  }
}
