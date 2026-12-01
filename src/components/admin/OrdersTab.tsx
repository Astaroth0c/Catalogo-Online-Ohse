'use client'

import { useEffect, useMemo, useState } from 'react'
import { Check, ClipboardList, Loader2, RotateCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { toast } from 'sonner'
import type { Order } from '@/lib/types'
import { formatBRL, formatDateTime } from '@/lib/format'

export function OrdersTab() {
  const [orders, setOrders] = useState<Order[] | null>(null)
  const [deleting, setDeleting] = useState<Order | null>(null)

  async function load() {
    try {
      const res = await fetch('/api/orders', { cache: 'no-store' })
      const data = await res.json()
      setOrders(data.orders ?? [])
    } catch {
      toast.error('Erro ao carregar os pedidos.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const summary = useMemo(() => {
    const list = orders ?? []
    return {
      total: list.length,
      pendentes: list.filter((o) => o.status === 'pendente').length,
      atendidos: list.filter((o) => o.status === 'atendido').length,
      valorTotal: list.reduce((s, o) => s + o.total, 0),
    }
  }, [orders])

  async function toggleStatus(o: Order) {
    try {
      const next = o.status === 'pendente' ? 'atendido' : 'pendente'
      const res = await fetch(`/api/orders/${o.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: next }),
      })
      if (!res.ok) throw new Error()
      setOrders((prev) =>
        prev ? prev.map((x) => (x.id === o.id ? { ...x, status: next } : x)) : prev
      )
      toast.success(next === 'atendido' ? 'Pedido marcado como atendido.' : 'Pedido reaberto.')
    } catch {
      toast.error('Erro ao atualizar o pedido.')
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      const res = await fetch(`/api/orders/${deleting.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setOrders((prev) => (prev ? prev.filter((x) => x.id !== deleting.id) : prev))
      toast.success('Pedido excluído.')
    } catch {
      toast.error('Erro ao excluir o pedido.')
    } finally {
      setDeleting(null)
    }
  }

  if (orders === null) {
    return (
      <div className="flex items-center justify-center py-20 text-steel">
        <Loader2 className="h-6 w-6 animate-spin" />
      </div>
    )
  }

  return (
    <div>
      <div className="mb-4">
        <h2 className="text-xl font-black text-ink">Pedidos</h2>
        <p className="text-sm text-steel">
          Toda lista enviada pelo WhatsApp é registrada aqui automaticamente
        </p>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <SummaryCard label="Pedidos" value={String(summary.total)} />
        <SummaryCard label="Pendentes" value={String(summary.pendentes)} highlight={summary.pendentes > 0} />
        <SummaryCard label="Atendidos" value={String(summary.atendidos)} />
        <SummaryCard label="Valor total" value={formatBRL(summary.valorTotal)} />
      </div>

      {/* Lista */}
      {orders.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-center">
          <ClipboardList className="h-10 w-10 text-steel/40" />
          <p className="mt-3 text-sm font-medium text-steel">Nenhum pedido ainda</p>
          <p className="mt-1 text-xs text-steel">
            Assim que um cliente enviar o orçamento pelo WhatsApp, aparece aqui.
          </p>
        </div>
      ) : (
        <div className="mt-4 max-h-[560px] space-y-3 overflow-y-auto pr-1 scrollbar-thin">
          {orders.map((o) => (
            <article
              key={o.id}
              className="overflow-hidden rounded-2xl border border-line bg-white shadow-sm"
            >
              {/* Cabeçalho do pedido */}
              <div className="flex items-center justify-between gap-2 border-b border-line bg-mist px-4 py-2.5">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-ink">
                    {o.customerName || 'Cliente não informado'}
                  </p>
                  <p className="text-[11px] text-steel">{formatDateTime(o.createdAt)}</p>
                </div>
                {o.status === 'atendido' ? (
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2.5 py-1 text-[11px] font-bold text-emerald-700">
                    ✓ Atendido
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-700">
                    Pendente
                  </span>
                )}
              </div>

              {/* Itens */}
              <ul className="divide-y divide-line px-4">
                {o.items.map((item, idx) => (
                  <li key={`${o.id}-${idx}`} className="flex items-center justify-between gap-2 py-1.5">
                    <span className="min-w-0 truncate text-xs text-steel">
                      <strong className="text-ink">{item.qty}x</strong> {item.name}
                      <span className="text-steel/70"> ({item.unit || 'un'})</span>
                    </span>
                    <span className="shrink-0 text-xs font-semibold text-ink">
                      {formatBRL(item.price * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>

              {/* Rodapé com ações */}
              <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-2.5">
                <div>
                  <span className="text-[11px] uppercase text-steel">Total</span>
                  <p className="text-lg font-black leading-tight text-brand">
                    {formatBRL(o.total)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => toggleStatus(o)}
                    variant="outline"
                    size="sm"
                    className="gap-1.5"
                  >
                    {o.status === 'atendido' ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" />
                        Reabrir
                      </>
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Atender
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => setDeleting(o)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-red-600 hover:text-red-700"
                    aria-label="Excluir pedido"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Confirmar exclusão */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir pedido?</AlertDialogTitle>
            <AlertDialogDescription>
              O pedido de <strong>{deleting?.customerName || 'cliente não informado'}</strong> no
              valor de <strong>{deleting ? formatBRL(deleting.total) : ''}</strong> será removido.
              Essa ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function SummaryCard({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-2xl border p-4 ${
        highlight ? 'border-amber-300 bg-amber-50' : 'border-line bg-white'
      }`}
    >
      <p className="text-[11px] font-semibold uppercase tracking-wide text-steel">{label}</p>
      <p className="mt-1 truncate text-xl font-black text-ink">{value}</p>
    </div>
  )
}
