'use client'

import { Plus } from 'lucide-react'
import type { Product, Store } from '@/lib/types'
import { formatBRL } from '@/lib/format'

export function ScrollList({
  store,
  products,
  onAdd,
  onOpen,
}: {
  store: Store
  products: Product[]
  onAdd: (p: Product) => void
  onOpen?: (p: Product) => void
}) {

  // Agrupa por categoria
  const grouped = products.reduce<Record<string, Product[]>>((acc, p) => {
    const cat = p.category || 'Outros'
    ;(acc[cat] = acc[cat] || []).push(p)
    return acc
  }, {})

  return (
    <div className="mx-auto w-full max-w-xl">
      {/* Capa */}
      <div
        className="relative overflow-hidden rounded-3xl p-6 text-white shadow-lg"
        style={{ background: `linear-gradient(135deg, ${store.primaryColor}, ${store.secondaryColor})` }}
      >
        <div className="flex items-center gap-4">
          {store.logoUrl ? (
            <img
              src={store.logoUrl}
              alt={store.name}
              className="h-16 w-16 rounded-2xl bg-white/95 object-contain p-2 shadow-xl"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/95 text-2xl font-black" style={{ color: store.primaryColor }}>
              {store.name.charAt(0)}
            </div>
          )}
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wider opacity-80">
              {store.city || 'Catálogo'}
            </p>
            <h1 className="truncate text-2xl font-black leading-tight">
              {store.coverTitle || 'Catálogo de Ofertas'}
            </h1>
            {store.coverSubtitle && (
              <p className="text-sm font-medium opacity-90">{store.coverSubtitle}</p>
            )}
          </div>
        </div>
        {store.tagline && <p className="mt-4 text-sm opacity-90">{store.tagline}</p>}
      </div>

      {/* Lista de produtos agrupados */}
      {Object.entries(grouped).map(([cat, items]) => (
        <section key={cat} className="mt-6">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-steel">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: store.primaryColor }} />
            {cat}
          </h2>
          <div className="space-y-3">
            {items.map((p) => (
              <article
                key={p.id}
                className="flex gap-3 overflow-hidden rounded-2xl border border-line bg-white p-3 shadow-sm transition hover:shadow-md"
              >
                <button
                  onClick={() => onOpen?.(p)}
                  className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-mist"
                  aria-label={`Ver detalhes de ${p.name}`}
                >
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover transition hover:scale-105" />
                  ) : (
                    <div
                      className="flex h-full w-full items-center justify-center text-3xl font-black"
                      style={{ color: store.primaryColor }}
                    >
                      {p.name.charAt(0)}
                    </div>
                  )}
                </button>
                <div className="flex min-w-0 flex-1 flex-col">
                  <h3
                    className="cursor-pointer text-base font-bold leading-tight text-ink hover:underline"
                    onClick={() => onOpen?.(p)}
                  >
                    {p.name}
                  </h3>
                  {p.description && (
                    <p className="mt-0.5 line-clamp-2 text-xs leading-relaxed text-steel">
                      {p.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-end justify-between pt-2">
                    <div>
                      {p.oldPrice && (
                        <p className="text-[11px] text-neutral-400 line-through">
                          {formatBRL(p.oldPrice)}
                        </p>
                      )}
                      <p className="text-lg font-black" style={{ color: store.primaryColor }}>
                        {formatBRL(p.price)}
                      </p>
                      <p className="text-[10px] text-neutral-400">/ {p.unit || 'un'}</p>
                    </div>
                    <button
                      onClick={() => onAdd(p)}
                      className="flex h-9 items-center gap-1 rounded-full px-3 text-xs font-bold text-white shadow active:scale-95"
                      style={{ backgroundColor: store.primaryColor }}
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Orçar
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}

      {/* Rodapé da lista */}
      <div className="mt-8 rounded-2xl p-5 text-center text-white" style={{ backgroundColor: store.secondaryColor }}>
        <p className="text-sm font-bold">{store.name}</p>
        <p className="mt-1 text-xs opacity-80">Monte seu orçamento e envie no WhatsApp 🧡</p>
      </div>
    </div>
  )
}
