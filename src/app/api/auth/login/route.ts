import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import {
  SESSION_COOKIE,
  buildSessionCookieValue,
  sessionCookieOptions,
} from '@/lib/session'
import { rateLimit, getClientIp } from '@/lib/rateLimit'
import { validate, loginSchema } from '@/lib/validation'
import { ok, badRequest, unauthorized, tooManyRequests, safe, readJson } from '@/lib/api'

// 5 tentativas a cada 15 minutos por IP (proteção contra força bruta).
const LOGIN_MAX = 5
const LOGIN_WINDOW = 15 * 60 * 1000

export async function POST(req: NextRequest) {
  return safe(async () => {
    const ip = getClientIp(req)
    const rl = rateLimit(`login:${ip}`, LOGIN_MAX, LOGIN_WINDOW)
    if (!rl.ok) {
      return tooManyRequests(rl.retryAfter, `Muitas tentativas. Aguarde ${rl.retryAfter}s.`)
    }

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(loginSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const { email, password } = v.data

    const store = await db.store.findUnique({ where: { email } })
    // Mensagem genérica — não revela se o email existe.
    const invalid = () => unauthorized('Email ou senha inválidos.')

    if (!store) return invalid()

    const match = await bcrypt.compare(password, store.passwordHash)
    if (!match) return invalid()

    const res = ok({
      id: store.id,
      name: store.name,
      slug: store.slug,
      email: store.email,
    })
    res.cookies.set(
      SESSION_COOKIE,
      buildSessionCookieValue(store.id),
      sessionCookieOptions()
    )
    return res
  })
}

export async function GET() {
  return safe(async () => {
    const { getCurrentStore } = await import('@/lib/session')
    const store = await getCurrentStore()
    if (!store) {
      return ok({ store: null })
    }
    return ok({
      store: {
        id: store.id,
        name: store.name,
        slug: store.slug,
        email: store.email,
      },
    })
  })
}
