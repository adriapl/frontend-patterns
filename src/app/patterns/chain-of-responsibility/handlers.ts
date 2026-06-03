/**
 * CHAIN OF RESPONSIBILITY — pasa una petición por una fila de manejadores.
 * Cada uno decide: la procesa (y corta la cadena) o la pasa al siguiente.
 * Así cada chequeo vive en su propia clase y se reordenan/reutilizan sin
 * tocar a los demás, en lugar de un único método lleno de if anidados.
 */
export interface RequestCtx {
  authenticated: boolean;
  validData: boolean;
  underRateLimit: boolean;
  cached: boolean;
}

export interface HandlerResult {
  readonly status: string;
  readonly message: string;
  readonly ok: boolean;
}

export interface TraceStep {
  readonly handler: string;
  readonly outcome: 'pasa' | 'corta';
  readonly note: string;
}

export abstract class Handler {
  private next?: Handler;
  abstract readonly name: string;
  protected abstract readonly passNote: string;

  /** Enlaza el siguiente eslabón y lo devuelve para poder encadenar. */
  setNext(handler: Handler): Handler {
    this.next = handler;
    return handler;
  }

  handle(ctx: RequestCtx, trace: TraceStep[]): HandlerResult {
    const blocked = this.check(ctx);
    if (blocked) {
      trace.push({ handler: this.name, outcome: 'corta', note: blocked.message });
      return blocked; // este eslabón resuelve y corta la cadena
    }
    trace.push({ handler: this.name, outcome: 'pasa', note: this.passNote });
    if (this.next) return this.next.handle(ctx, trace);
    return { status: '200', message: 'Pedido procesado por el sistema', ok: true };
  }

  /** Devuelve un resultado si este handler corta; null si deja pasar. */
  protected abstract check(ctx: RequestCtx): HandlerResult | null;
}

class AuthHandler extends Handler {
  readonly name = '🔐 Autenticación';
  protected readonly passNote = 'usuario autenticado';
  protected check(ctx: RequestCtx): HandlerResult | null {
    return ctx.authenticated ? null : { status: '401', message: 'No autenticado', ok: false };
  }
}

class ValidationHandler extends Handler {
  readonly name = '🧪 Validación';
  protected readonly passNote = 'datos correctos';
  protected check(ctx: RequestCtx): HandlerResult | null {
    return ctx.validData ? null : { status: '400', message: 'Datos inválidos', ok: false };
  }
}

class RateLimitHandler extends Handler {
  readonly name = '🚦 Rate limit';
  protected readonly passNote = 'dentro del límite';
  protected check(ctx: RequestCtx): HandlerResult | null {
    return ctx.underRateLimit ? null : { status: '429', message: 'Demasiadas peticiones', ok: false };
  }
}

class CacheHandler extends Handler {
  readonly name = '⚡ Caché';
  protected readonly passNote = 'sin caché, sigue al sistema';
  protected check(ctx: RequestCtx): HandlerResult | null {
    return ctx.cached ? { status: '200', message: 'Respuesta servida desde caché', ok: true } : null;
  }
}

/** Construye la cadena en orden y devuelve el primer eslabón. */
export function buildChain(): Handler {
  const auth = new AuthHandler();
  auth.setNext(new ValidationHandler()).setNext(new RateLimitHandler()).setNext(new CacheHandler());
  return auth;
}
