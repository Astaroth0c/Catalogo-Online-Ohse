'use client'

import { useState } from 'react'
import { Minus, Plus, ShoppingCart, Trash2, X, MessageCircle } from 'lucide-react'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { CartItem, Store } from '@/lib/types'
import { formatBRL } from '@/lib/format'

export function CartDrawer({
  open,
  onOpenChange,
  store,
  items,
  onInc,
  onDec,
  onRemove,
  onClear,
  onSendOrder,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
  store: Store
  items: CartItem[]
  onInc: (id: string) => void
  onDec: (id: string) => void
  onRemove: (id: string) => void
  onClear: () => void
  onSendOrder: (customerName?: string) => void
}) {
  const [customerName, setCustomerName] = useState('')
  const total = items.reduce((s, i) => s + i.price * i.qty, 0)
  const count = items.reduce((s, i) => s + i.qty, 0)

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-line px-5 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="flex h-9 w-9 items-center justify-center rounded-lg text-white"
                style={{ backgroundColor: store.primaryColor }}
              >
                <ShoppingCart className="h-4 w-4" />
              </div>
              <div>
                <SheetTitle className="text-base">Seu orçamento</SheetTitle>
                <SheetDescription className="text-xs">
                  {count} {count === 1 ? 'item' : 'itens'}
                </SheetDescription>
              </div>
            </div>
          </div>
        </SheetHeader>

        {/* Itens */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-mist text-steel">
                <ShoppingCart className="h-7 w-7" />
              </div>
              <p className="mt-3 text-sm font-medium text-steel">
                Seu orçamento está vazio
              </p>
              <p className="mt-1 text-xs text-steel">
                Toque em <strong>Orçar</strong> nos produtos para adicionar
              </p>
              <Button
                onClick={() => onOpenChange(false)}
                variant="outline"
                size="sm"
                className="mt-5 gap-2"
              >
                <X className="h-4 w-4" />
                Voltar ao catálogo
              </Button>
            </div>
          ) : (
            <ul className="space-y-2">
              {items.map((i) => (
                <li
                  key={i.id}
                  className="flex items-center gap-3 rounded-xl border border-line bg-white p-2.5"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-ink">{i.name}</p>
                    <p className="text-xs text-steel">
                      {formatBRL(i.price)} / {i.unit || 'un'}
                    </p>
                  </div>
                  {/* Controle de quantidade */}
                  <div className="flex items-center gap-1 rounded-full border border-line bg-mist p-0.5">
                    <button
                      onClick={() => onDec(i.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-ink shadow-sm transition hover:bg-line"
                      aria-label="Diminuir"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-6 text-center text-sm font-bold text-ink">
                      {i.qty}
                    </span>
                    <button
                      onClick={() => onInc(i.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full text-white shadow-sm transition"
                      style={{ backgroundColor: store.primaryColor }}
                      aria-label="Aumentar"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="w-20 text-right">
                    <p className="text-sm font-black" style={{ color: store.primaryColor }}>
                      {formatBRL(i.price * i.qty)}
                    </p>
                  </div>
                  <button
                    onClick={() => onRemove(i.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-steel transition hover:bg-red-50 hover:text-red-600"
                    aria-label="Remover"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Rodapé do carrinho */}
        {items.length > 0 && (
          <div className="border-t border-line bg-white px-5 py-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm text-steel">Total aproximado</span>
              <span className="text-2xl font-black" style={{ color: store.primaryColor }}>
                {formatBRL(total)}
              </span>
            </div>

            {/* Nome do cliente (opcional) */}
            <Input
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Seu nome (opcional)"
              className="mb-3 h-11"
              maxLength={120}
            />

            <Button
              onClick={() => onSendOrder(customerName.trim() || undefined)}
              className="h-12 w-full gap-2 text-base font-bold text-white"
              style={{ backgroundColor: '#25D366' }}
            >
              <MessageCircle className="h-5 w-5" />
              Enviar pedido no WhatsApp
            </Button>
            <button
              onClick={onClear}
              className="mt-2 w-full text-center text-xs text-steel underline hover:text-ink"
            >
              Limpar orçamento
            </button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  )
}
