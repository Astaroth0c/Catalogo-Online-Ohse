/**
 * Rate limiting simples em memória, por chave (IP + identificador).
 *
 * Não depende de Redis/MySQL — atende perfeitamente um catálogo de uma
 * loja. A janela deslizante conta tentativas dentro dos últimos
 * `windowMs` milissegundos e bloqueia quando excede `max`.
 */

type Bucket = { count: number; firstAt: number; blockedUntil: number }

const store = new Map<string, Bucket>()

// Limpa buckets antigos a cada 5 minutos para não vazar memória.
const GC_INTERVAL = 5 * 60 * 1000
let lastGc = Date.now()

function gc(now: number, windowMs: number) {
  if (now - lastGc < GC_INTERVAL) return
  lastGc = now
  for (const [k, b] of store) {
    if (now - b.firstAt > windowMs * 2 && now > b.blockedUntil) {
      store.delete(k)
    }
  }
}

export type RateLimitResult = { ok: boolean; retryAfter: number }

export function rateLimit(
  key: string,
  max: number,
  windowMs: number,
  blockMs: number = windowMs
): RateLimitResult {
  const now = Date.now()
  gc(now, windowMs)

  const bucket = store.get(key)

  // Bloqueio ativo
  if (bucket && now < bucket.blockedUntil) {
    return { ok: false, retryAfter: Math.ceil((bucket.blockedUntil - now) / 1000) }
  }

  // Janela expirou — reset
  if (!bucket || now - bucket.firstAt > windowMs) {
    store.set(key, { count: 1, firstAt: now, blockedUntil: 0 })
    return { ok: true, retryAfter: 0 }
  }

  bucket.count++
  if (bucket.count > max) {
    bucket.blockedUntil = now + blockMs
    return { ok: false, retryAfter: Math.ceil(blockMs / 1000) }
  }

  return { ok: true, retryAfter: 0 }
}

/** Extrai IP do cliente considerando proxies comuns. */
export function getClientIp(req: Request): string {
  const xf = req.headers.get('x-forwarded-for')
  if (xf) return xf.split(',')[0].trim()
  const xr = req.headers.get('x-real-ip')
  if (xr) return xr.trim()
  return 'unknown'
}
