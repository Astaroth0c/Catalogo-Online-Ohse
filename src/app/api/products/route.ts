import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { validate, productCreateSchema } from '@/lib/validation'
import { ok, unauthorized, badRequest, safe, readJson } from '@/lib/api'

/** Lista produtos da loja logada (painel admin). */
export async function GET() {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const products = await db.product.findMany({
      where: { storeId: store.id },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })
    return ok({ products })
  })
}

/** Cria produto. */
export async function POST(req: NextRequest) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const v = validate(productCreateSchema, parsed.data)
    if (!v.ok) return badRequest(v.error)

    const product = await db.product.create({
      data: {
        storeId: store.id,
        name: v.data.name,
        description: v.data.description ?? null,
        price: v.data.price,
        oldPrice: v.data.oldPrice ?? null,
        imageUrl: v.data.imageUrl ?? null,
        category: v.data.category ?? null,
        unit: v.data.unit ?? null,
        active: v.data.active ?? true,
        order: v.data.order ?? 0,
      },
    })

    return ok({ product })
  })
}
