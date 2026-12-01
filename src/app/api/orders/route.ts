import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { getCurrentStore } from '@/lib/session'
import { ok, unauthorized, badRequest, notFound, safe, readJson } from '@/lib/api'

/**
 * Registra um pedido de orçamento enviado pelo catálogo (endpoint público).
 * Sanitiza todos os campos vindos do cliente — nunca confia no input.
 */
export async function POST(req: NextRequest) {
  return safe(async () => {
    const parsed = await readJson(req)
    if (!parsed.ok) return parsed.response
    const body = parsed.data as Record<string, unknown>

    const slug = String(body?.slug ?? '').trim().slice(0, 80)
    const itemsRaw = body?.items
    if (!slug || !Array.isArray(itemsRaw) || itemsRaw.length === 0) {
      return badRequest('Pedido inválido.')
    }

    const store = await db.store.findUnique({ where: { slug } })
    if (!store) return notFound('Loja não encontrada.')

    // Sanitiza os itens (só campos conhecidos, com limites).
    const safeItems = itemsRaw.slice(0, 100).map((i) => {
      const it = (i ?? {}) as Record<string, unknown>
      return {
        id: String(it?.id ?? '').slice(0, 100),
        name: String(it?.name ?? 'Produto').slice(0, 200),
        price: Number(it?.price) || 0,
        qty: Math.min(999, Math.max(1, Math.floor(Number(it?.qty) || 1))),
        unit: it?.unit ? String(it.unit).slice(0, 20) : null,
      }
    })

    const safeTotal =
      Number(body?.total) ||
      safeItems.reduce((s, i) => s + i.price * i.qty, 0)

    const order = await db.order.create({
      data: {
        storeId: store.id,
        customerName: body?.customerName
          ? String(body.customerName).trim().slice(0, 120)
          : null,
        items: JSON.stringify(safeItems),
        total: safeTotal,
      },
    })

    return ok({ ok: true, orderId: order.id })
  })
}

/** Lista pedidos da loja logada (admin). */
export async function GET() {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    const rows = await db.order.findMany({
      where: { storeId: store.id },
      orderBy: { createdAt: 'desc' },
      take: 200,
    })

    const orders = rows.map((r) => {
      let items: unknown[] = []
      try {
        items = JSON.parse(r.items)
      } catch {
        items = []
      }
      return {
        id: r.id,
        customerName: r.customerName,
        items,
        total: r.total,
        status: r.status,
        createdAt: r.createdAt,
      }
    })

    return ok({ orders })
  })
}
