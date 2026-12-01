import { NextRequest } from 'next/server'
import { db } from '@/lib/db'
import { ok, notFound, badRequest, safe } from '@/lib/api'

const SLUG_RE = /^[a-z0-9-]{1,80}$/i

/** Catálogo público: dados da loja + produtos ativos. Nunca expõe senha/email. */
export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  return safe(async () => {
    const { slug } = await params
    if (!slug || !SLUG_RE.test(slug)) {
      return badRequest('Catálogo inválido.')
    }

    const store = await db.store.findUnique({ where: { slug } })
    if (!store) {
      return notFound('Catálogo não encontrado.')
    }

    const products = await db.product.findMany({
      where: { storeId: store.id, active: true },
      orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
    })

    // Somente dados públicos — nada de email, passwordHash, id interno.
    return ok({
      store: {
        name: store.name,
        slug: store.slug,
        tagline: store.tagline,
        logoUrl: store.logoUrl,
        coverTitle: store.coverTitle,
        coverSubtitle: store.coverSubtitle,
        primaryColor: store.primaryColor,
        secondaryColor: store.secondaryColor,
        whatsappNumber: store.whatsappNumber,
        city: store.city,
      },
      products: products.map((p) => ({
        id: p.id,
        name: p.name,
        description: p.description,
        price: p.price,
        oldPrice: p.oldPrice,
        imageUrl: p.imageUrl,
        category: p.category,
        unit: p.unit,
      })),
    })
  })
}
