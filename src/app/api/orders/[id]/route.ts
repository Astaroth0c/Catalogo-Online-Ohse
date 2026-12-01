import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { validate, orderStatusSchema } from '@/lib/validation'
import { ok, unauthorized, badRequest, notFound, safe, readJson } from '@/lib/api'

/** Atualiza status do pedido (pendente | atendido). */
export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const { id } = await params
    if (!id) return badRequest('ID inválido.')

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(orderStatusSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const existing = await db.order.findUnique({ where: { id } })
    if (!existing || existing.storeId !== store.id) {
      return notFound('Pedido não encontrado.')
    }

    const order = await db.order.update({ where: { id }, data: { status: v.data.status } })
    return ok({ ok: true, status: order.status })
  })
}

/** Exclui pedido. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const { id } = await params
    if (!id) return badRequest('ID inválido.')

    const existing = await db.order.findUnique({ where: { id } })
    if (!existing || existing.storeId !== store.id) {
      return notFound('Pedido não encontrado.')
    }

    await db.order.delete({ where: { id } })
    return ok({ ok: true })
  })
}
