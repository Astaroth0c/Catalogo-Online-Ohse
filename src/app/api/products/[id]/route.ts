import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { validate, productUpdateSchema } from '@/lib/validation'
import { ok, unauthorized, badRequest, notFound, safe, readJson } from '@/lib/api'

/** Atualiza produto. */
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const { id } = await params
    if (!id) return badRequest('ID inválido.')

    const existing = await db.product.findUnique({ where: { id } })
    if (!existing || existing.storeId !== store.id) {
      return notFound('Produto não encontrado.')
    }

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(productUpdateSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const d = v.data
    const product = await db.product.update({
      where: { id },
      data: {
        name: d.name ?? existing.name,
        description: d.description !== undefined ? d.description : existing.description,
        price: d.price !== undefined ? d.price : existing.price,
        oldPrice: d.oldPrice !== undefined ? d.oldPrice : existing.oldPrice,
        imageUrl: d.imageUrl !== undefined ? d.imageUrl : existing.imageUrl,
        category: d.category !== undefined ? d.category : existing.category,
        unit: d.unit !== undefined ? d.unit : existing.unit,
        active: d.active !== undefined ? d.active : existing.active,
        order: d.order !== undefined ? d.order : existing.order,
      },
    })

    return ok({ product })
  })
}

/** Deleta produto. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const { id } = await params
    if (!id) return badRequest('ID inválido.')

    const existing = await db.product.findUnique({ where: { id } })
    if (!existing || existing.storeId !== store.id) {
      return notFound('Produto não encontrado.')
    }

    await db.product.delete({ where: { id } })
    return ok({ ok: true })
  })
}
