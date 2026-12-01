import { NextRequest } from 'next/server'
import bcrypt from 'bcryptjs'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { validate, changePasswordSchema } from '@/lib/validation'
import { ok, unauthorized, badRequest, safe, readJson } from '@/lib/api'

/**
 * Troca a senha do admin logado.
 *
 * Requer a senha atual (proteção contra sessão roubada) e exige no mínimo
 * 6 caracteres na nova. Re-hasheia com bcrypt e atualiza no banco.
 */
export async function POST(req: NextRequest) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(changePasswordSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const { currentPassword, newPassword } = v.data

    const match = await bcrypt.compare(currentPassword, store.passwordHash)
    if (!match) {
      return badRequest('A senha atual está incorreta.')
    }

    // Não deixa redefinir para a mesma senha (evita confusão).
    const sameAsOld = await bcrypt.compare(newPassword, store.passwordHash)
    if (sameAsOld) {
      return badRequest('A nova senha deve ser diferente da atual.')
    }

    const newHash = await bcrypt.hash(newPassword, 10)
    await db.store.update({
      where: { id: store.id },
      data: { passwordHash: newHash },
    })

    return ok({ ok: true })
  })
}
