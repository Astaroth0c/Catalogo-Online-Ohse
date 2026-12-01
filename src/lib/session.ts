import { cookies } from 'next/headers'
import { db } from './db'
import { verifySessionToken, createSessionToken, TOKEN_TTL } from './auth'

export const SESSION_COOKIE = 'catalog_admin_session'

/**
 * Pega a loja dona da sessão atual.
 *
 * O cookie agora guarda um token HMAC assinado (não o storeId puro),
 * então mesmo que o cookie vaze, não dá pra forjar outra sessão sem o
 * segredo. Verificação com timingSafeEqual evita timing attacks.
 */
export async function getCurrentStore() {
  const cookieStore = await cookies()
  const token = cookieStore.get(SESSION_COOKIE)?.value
  if (!token) return null

  const verified = verifySessionToken(token)
  if (!verified) return null

  try {
    const store = await db.store.findUnique({ where: { id: verified.storeId } })
    return store
  } catch {
    return null
  }
}

/** Garante que há sessão; retorna a loja ou null. */
export async function requireStore() {
  return getCurrentStore()
}

/** Cria o valor do cookie de sessão assinado para uma loja. */
export function buildSessionCookieValue(storeId: string): string {
  return createSessionToken(storeId)
}

/** Opções padrão do cookie de sessão. */
export function sessionCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production'
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    maxAge: TOKEN_TTL,
    secure: isProd,
  }
}
