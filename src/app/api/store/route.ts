import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { validate, storeUpdateSchema } from '@/lib/validation'
import { ok, unauthorized, badRequest, safe, readJson } from '@/lib/api'

/** Remove campos sensíveis antes de devolver a loja ao painel. */
function sanitize<T extends { passwordHash?: string }>(store: T) {
  const { passwordHash: _omit, ...rest } = store
  return rest
}

/** Atualiza dados da loja (marca, whatsapp, logo, cores, capa). */
export async function PUT(req: NextRequest) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(storeUpdateSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const d = v.data
    const updated = await db.store.update({
      where: { id: store.id },
      data: {
        name: d.name ?? store.name,
        tagline: d.tagline !== undefined ? d.tagline : store.tagline,
        logoUrl: d.logoUrl !== undefined ? d.logoUrl : store.logoUrl,
        coverTitle: d.coverTitle !== undefined ? d.coverTitle : store.coverTitle,
        coverSubtitle: d.coverSubtitle !== undefined ? d.coverSubtitle : store.coverSubtitle,
        primaryColor: d.primaryColor ?? store.primaryColor,
        secondaryColor: d.secondaryColor ?? store.secondaryColor,
        whatsappNumber: d.whatsappNumber !== undefined ? d.whatsappNumber : store.whatsappNumber,
        city: d.city !== undefined ? d.city : store.city,
      },
    })

    return ok({ store: sanitize(updated) })
  })
}

/** Retorna dados da loja logada (para o painel) — sem o hash de senha. */
export async function GET() {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()
    return ok({ store: sanitize(store) })
  })
}
