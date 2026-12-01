'use client'

import { useEffect, useMemo, useState } from 'react'
import { Copy, Loader2, Package, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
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
import { ProductDialog } from './ProductDialog'
import type { Product } from '@/lib/types'
import { formatBRL } from '@/lib/format'

export function ProductsTab() {
  const [products, setProducts] = useState<Product[] | null>(null)
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<Product | 'new' | null>(null)
  const [deleting, setDeleting] = useState<Product | null>(null)

  async function load() {
    try {
      const res = await fetch('/api/products', { cache: 'no-store' })
      const data = await res.json()
      setProducts(data.products ?? [])
    } catch {
      toast.error('Erro ao carregar produtos.')
    }
  }

  useEffect(() => {
    load()
  }, [])

  const filtered = useMemo(() => {
    if (!products) return []
    const q = query.trim().toLowerCase()
    if (!q) return products
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.category ?? '').toLowerCase().includes(q)
    )
  }, [products, query])

  async function toggleActive(p: Product, active: boolean) {
    try {
      const res = await fetch(`/api/products/${p.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active }),
      })
      if (!res.ok) throw new Error()
      setProducts((prev) =>
        prev ? prev.map((x) => (x.id === p.id ? { ...x, active } : x)) : prev
      )
      toast.success(active ? 'Produto no catálogo.' : 'Produto removido do catálogo.')
    } catch {
      toast.error('Erro ao atualizar produto.')
    }
  }

  async function duplicateProduct(p: Product) {
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: `${p.name} (cópia)`,
          description: p.description,
          price: p.price,
          oldPrice: p.oldPrice,
          imageUrl: p.imageUrl,
          category: p.category,
          unit: p.unit,
          active: false,
        }),
      })
      if (!res.ok) throw new Error()
      toast.success('Produto duplicado como oculto. Edite e ative quando quiser.')
      load()
    } catch {
      toast.error('Erro ao duplicar o produto.')
    }
  }

  async function handleDelete() {
    if (!deleting) return
    try {
      const res = await fetch(`/api/products/${deleting.id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setProducts((prev) => (prev ? prev.filter((x) => x.id !== deleting.id) : prev))
      toast.success('Produto excluído.')
    } catch {
      toast.error('Erro ao excluir produto.')
    } finally {
      setDeleting(null)
    }
  }

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-black text-ink">Produtos</h2>
          <p className="text-sm text-steel">
            {products ? `${products.length} produto(s)` : 'Carregando…'} · ative os que vão pro catálogo
          </p>
        </div>
        <Button onClick={() => setEditing('new')} className="gap-2 bg-brand hover:bg-brand/90">
          <Plus className="h-4 w-4" />
          Novo produto
        </Button>
      </div>

      {/* Busca */}
      <div className="relative mt-4">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <Input
          placeholder="Buscar por nome ou categoria…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Lista */}
      {products === null ? (
        <div className="flex items-center justify-center py-20 text-neutral-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white py-16 text-center">
          <Package className="h-10 w-10 text-neutral-300" />
          <p className="mt-3 text-sm font-medium text-steel">
            {query ? 'Nenhum produto encontrado.' : 'Ainda não há produtos.'}
          </p>
          {!query && (
            <Button
              onClick={() => setEditing('new')}
              variant="outline"
              className="mt-4 gap-2"
            >
              <Plus className="h-4 w-4" />
              Cadastrar primeiro produto
            </Button>
          )}
        </div>
      ) : (
        <>
          {/* Desktop table */}
          <div className="mt-4 hidden overflow-hidden rounded-2xl border border-line bg-white md:block">
            <table className="w-full text-sm">
              <thead className="bg-mist text-left text-xs uppercase text-steel">
                <tr>
                  <th className="px-4 py-3 font-semibold">Produto</th>
                  <th className="px-4 py-3 font-semibold">Categoria</th>
                  <th className="px-4 py-3 font-semibold">Preço</th>
                  <th className="px-4 py-3 font-semibold">No catálogo</th>
                  <th className="px-4 py-3 text-right font-semibold">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {filtered.map((p) => (
                  <tr key={p.id} className="hover:bg-mist">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-mist">
                          {p.imageUrl ? (
                            <img
                              src={p.imageUrl}
                              alt={p.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-neutral-300">
                              <Package className="h-4 w-4" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink">{p.name}</p>
                          <p className="truncate text-xs text-steel">{p.unit ?? 'un'}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      {p.category ? (
                        <Badge variant="secondary">{p.category}</Badge>
                      ) : (
                        <span className="text-neutral-400">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col">
                        <span className="font-bold text-ink">{formatBRL(p.price)}</span>
                        {p.oldPrice && (
                          <span className="text-xs text-neutral-400 line-through">
                            {formatBRL(p.oldPrice)}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={!!p.active}
                          onCheckedChange={(v) => toggleActive(p, v)}
                        />
                        <span className={`text-xs ${p.active ? 'text-brand' : 'text-neutral-400'}`}>
                          {p.active ? 'Ativo' : 'Oculto'}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setEditing(p)}
                          className="gap-1"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Editar
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => duplicateProduct(p)}
                          className="gap-1 text-steel hover:text-ink"
                          aria-label={`Duplicar ${p.name}`}
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleting(p)}
                          className="gap-1 text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards */}
          <div className="mt-4 grid gap-3 md:hidden">
            {filtered.map((p) => (
              <div
                key={p.id}
                className="flex items-center gap-3 rounded-2xl border border-line bg-white p-3"
              >
                <div className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-mist">
                  {p.imageUrl ? (
                    <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-neutral-300">
                      <Package className="h-5 w-5" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold text-ink">{p.name}</p>
                  <p className="text-sm font-bold text-brand">{formatBRL(p.price)}</p>
                  {p.category && (
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {p.category}
                    </Badge>
                  )}
                </div>
                <div className="flex flex-col gap-1">
                  <Switch checked={!!p.active} onCheckedChange={(v) => toggleActive(p, v)} />
                  <div className="flex gap-1">
                    <Button variant="outline" size="icon" onClick={() => setEditing(p)} className="h-8 w-8">
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => duplicateProduct(p)}
                      className="h-8 w-8 text-steel hover:text-ink"
                      aria-label={`Duplicar ${p.name}`}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setDeleting(p)}
                      className="h-8 w-8 text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Dialog criar/editar */}
      {editing && (
        <ProductDialog
          product={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null)
            load()
          }}
        />
      )}

      {/* Confirmar exclusão */}
      <AlertDialog open={!!deleting} onOpenChange={(o) => !o && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir produto?</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleting?.name}</strong>? Essa ação não pode
              ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-red-600 hover:bg-red-700"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
