'use client'

import { useState } from 'react'
import { Minus, Plus, ShoppingCart } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import type { Product, Store } from '@/lib/types'
import { formatBRL } from '@/lib/format'

export function ProductDetailModal({
  store,
  product,
  open,
  onOpenChange,
  onAdd,
}: {
  store: Store
  product: Product | null
  open: boolean
  onOpenChange: (o: boolean) => void
  onAdd: (p: Product, qty: number) => void
}) {
  // qty começa em 1 a cada montagem (o pai remonta por key quando muda o produto)
  const [qty, setQty] = useState(1)

  if (!product) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-md">
        {/* Foto grande */}
        <div className="relative">
          <div className="h-64 w-full overflow-hidden" style={{ backgroundColor: '#EAF4FB' }}>
            {product.imageUrl ? (
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-full w-full object-contain"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-7xl font-black"
                style={{ color: store.primaryColor }}
              >
                {product.name.charAt(0)}
              </div>
            )}
          </div>
          {product.category && (
            <span
              className="absolute left-4 top-4 rounded-full px-3 py-1 text-xs font-bold text-white shadow"
              style={{ backgroundColor: store.primaryColor }}
            >
              {product.category}
            </span>
          )}
        </div>

        <div className="px-5 pb-5">
          <DialogTitle className="text-xl font-black leading-tight text-ink">
            {product.name}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Detalhes do produto {product.name}
          </DialogDescription>

          {product.description && (
            <p className="mt-2 text-sm leading-relaxed text-steel">
              {product.description}
            </p>
          )}

          {/* Preço */}
          <div className="mt-4 flex items-end gap-3">
            {product.oldPrice && (
              <span className="pb-1 text-sm text-neutral-400 line-through">
                {formatBRL(product.oldPrice)}
              </span>
            )}
            <span className="text-3xl font-black" style={{ color: store.primaryColor }}>
              {formatBRL(product.price)}
            </span>
            <span className="pb-1.5 text-xs text-steel">/ {product.unit || 'un'}</span>
          </div>

          {/* Quantidade + adicionar */}
          <div className="mt-5 flex items-center gap-3">
            <div className="flex items-center gap-1 rounded-full border border-line bg-white p-1">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-mist text-ink transition hover:bg-line"
                aria-label="Diminuir quantidade"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center text-base font-black text-ink">{qty}</span>
              <button
                onClick={() => setQty((q) => Math.min(999, q + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-full text-white shadow-sm transition active:scale-95"
                style={{ backgroundColor: store.primaryColor }}
                aria-label="Aumentar quantidade"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <Button
              onClick={() => {
                onAdd(product, qty)
                onOpenChange(false)
              }}
              className="h-11 flex-1 gap-2 text-base font-bold text-white"
              style={{ backgroundColor: store.primaryColor }}
            >
              <ShoppingCart className="h-5 w-5" />
              Adicionar · {formatBRL(product.price * qty)}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
