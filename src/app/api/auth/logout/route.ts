import { ok, safe } from '@/lib/api'
import { SESSION_COOKIE, sessionCookieOptions } from '@/lib/session'

export async function POST() {
  return safe(async () => {
    const res = ok({ ok: true })
    // Limpa o cookie reutilizando as mesmas opções (inclui secure em prod).
    res.cookies.set(SESSION_COOKIE, '', { ...sessionCookieOptions(), maxAge: 0 })
    return res
  })
}
