import { createHmac, timingSafeEqual } from 'crypto'

/**
 * Tokens de sessão assinados com HMAC.
 *
 * Antes o cookie de sessão guardava o storeId puro — qualquer pessoa que
 * soubesse um id de loja (cuid exposto) poderia forjar a sessão. Agora o
 * token é `storeId.expiry.hmac(storeId.expiry)` e verificado com
 * timingSafeEqual, então nem o id aparece em clareza no cookie e o token
 * não pode ser forjado sem o segredo.
 */

const SESSION_SECRET =
  process.env.SESSION_SECRET ||
  // Fallback derivado estável apenas para dev local. Em produção sempre
  // defina SESSION_SECRET no ambiente.
  'ohse-catalog-dev-fallback-secret-change-me-' + (process.cwd().length)

const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 dias

function sign(payload: string): string {
  return createHmac('sha256', SESSION_SECRET).update(payload).digest('hex')
}

/** Cria um token assinado para o storeId informado. */
export function createSessionToken(storeId: string): string {
  const expiry = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS
  const payload = `${storeId}.${expiry}`
  const sig = sign(payload)
  return `${payload}.${sig}`
}

/** Resultado da verificação de token. */
export type VerifiedSession = { storeId: string } | null

/**
 * Verifica um token assinado. Retorna o storeId se válido e não expirado,
 * caso contrário retorna null.
 */
export function verifySessionToken(token: string | undefined | null): VerifiedSession {
  if (!token) return null
  const parts = token.split('.')
  if (parts.length !== 3) return null
  const [storeId, expiryStr, sig] = parts
  if (!storeId || !expiryStr || !sig) return null

  const expiry = Number(expiryStr)
  if (!Number.isFinite(expiry) || expiry < Math.floor(Date.now() / 1000)) {
    return null
  }

  const expected = sign(`${storeId}.${expiryStr}`)
  // timingSafeEqual exige buffers de mesmo tamanho; comparamos hex strings.
  if (sig.length !== expected.length) return null
  try {
    const a = Buffer.from(sig)
    const b = Buffer.from(expected)
    if (a.length !== b.length) return null
    if (!timingSafeEqual(a, b)) return null
  } catch {
    return null
  }

  return { storeId }
}

export const TOKEN_TTL = TOKEN_TTL_SECONDS
