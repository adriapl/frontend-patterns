import { describe, expect, it } from 'vitest';
import { CachingUserApi, UserApi } from './user-api';

/** Servicio real de mentira: cuenta cuántas veces se le llama de verdad. */
function fakeReal(): UserApi & { calls: number } {
  return {
    calls: 0,
    async fetchUser(id: number) {
      this.calls++;
      return `user-${id}`;
    },
  };
}

describe('CachingUserApi (Proxy)', () => {
  it('hits the real service only once per id (cache)', async () => {
    const real = fakeReal();
    const proxy = new CachingUserApi(real);

    expect(await proxy.fetchUser(1)).toBe('user-1');
    expect(await proxy.fetchUser(1)).toBe('user-1'); // served from cache
    expect(await proxy.fetchUser(2)).toBe('user-2');

    expect(real.calls).toBe(2); // id 1 reused, id 2 fetched
  });

  it('has() reflects the cache and clear() empties it', async () => {
    const proxy = new CachingUserApi(fakeReal());
    expect(proxy.has(1)).toBe(false);
    await proxy.fetchUser(1);
    expect(proxy.has(1)).toBe(true);
    proxy.clear();
    expect(proxy.has(1)).toBe(false);
  });
});
