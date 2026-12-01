'use client'

import { useCallback, useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, BookOpenText, ListOrdered, Loader2, MessageCircle, Search, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Flipbook } from './Flipbook'
import { ScrollList } from './ScrollList'
import { CartDrawer } from './CartDrawer'
import { ProductDetailModal } from './ProductDetailModal'
import type { CartItem, Product, Store } from '@/lib/types'
import { formatBRL } from '@/lib/format'

const DEFAULT_TITLE = 'Catálogo Ohse · Painel + Revista de Ofertas'

export function CatalogView({ slug }: { slug: string }) {
  const [store, setStore] = useState<Store | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [mode, setMode] = useState<'revista' | 'lista'>('revista')
  const [cart, setCart] = useState<CartItem[]>(() => {
    if (typeof window === 'undefined') return []
    try {
      const raw = localStorage.getItem(`cart_${slug}`)
      return raw ? (JSON.parse(raw) as CartItem[]) : []
    } catch {
      return []
    }
  })
  const [cartOpen, setCartOpen] = useState(false)

  // Novidades: busca, filtro de categoria e modal de detalhe
  const [query, setQuery] = useState('')
  const [activeCategory, setActiveCategory] = useState('todas')
  const [detail, setDetail] = useState<Product | null>(null)
  const [detailOpen, setDetailOpen] = useState(false)

  // Carrega dados do catálogo público
  useEffect(() => {
    let cancelled = false
    async function load() {
      try {
        const res = await fetch(`/api/catalog/${slug}`, { cache: 'no-store' })
        const data = await res.json()
        if (cancelled) return
        if (!res.ok) {
          setError(data.error || 'Catálogo não encontrado.')
          setLoading(false)
          return
        }
        setStore(data.store)
        setProducts(data.products)
        setLoading(false)
      } catch {
        if (cancelled) return
        setError('Erro ao carregar o catálogo.')
        setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [slug])

  // Título dinâmico da página (SEO)
  useEffect(() => {
    if (store) {
      document.title = `${store.name} · Catálogo de ofertas`
    }
    return () => {
      document.title = DEFAULT_TITLE
    }
  }, [store])

  // Salva carrinho
  useEffect(() => {
    try {
      localStorage.setItem(`cart_${slug}`, JSON.stringify(cart))
    } catch {
      // ignore
    }
  }, [cart, slug])

  const categories = useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.category) set.add(p.category)
    })
    return Array.from(set)
  }, [products])

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase()
    return products.filter((p) => {
      const matchCategory = activeCategory === 'todas' || p.category === activeCategory
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        (p.description ?? '').toLowerCase().includes(q)
      return matchCategory && matchQuery
    })
  }, [products, query, activeCategory])

  const addToCart = useCallback((p: Product, qty = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.id === p.id)
      if (existing) {
        return prev.map((i) =>
          i.id === p.id ? { ...i, qty: Math.min(999, i.qty + qty) } : i
        )
      }
      return [
        ...prev,
        { id: p.id, name: p.name, price: p.price, unit: p.unit ?? 'un', qty },
      ]
    })
    toast.success(
      qty > 1 ? `${qty}x ${p.name} adicionados ao orçamento` : `${p.name} adicionado ao orçamento`
    )
  }, [])

  const incQty = useCallback((id: string) => {
    setCart((prev) => prev.map((i) => (i.id === id ? { ...i, qty: i.qty + 1 } : i)))
  }, [])
  const decQty = useCallback((id: string) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty - 1 } : i))
        .filter((i) => i.qty > 0)
    )
  }, [])
  const removeItem = useCallback((id: string) => {
    setCart((prev) => prev.filter((i) => i.id !== id))
  }, [])
  const clearCart = useCallback(() => {
    setCart([])
    toast.success('Orçamento limpo.')
  }, [])

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.qty, 0), [cart])
  const cartTotal = useMemo(() => cart.reduce((s, i) => s + i.price * i.qty, 0), [cart])

  // Envia o pedido: abre o WhatsApp com a mensagem formatada E registra no banco
  const sendOrder = useCallback(
    (customerName?: string) => {
      if (!store || cart.length === 0) return
      const lines = cart.map(
        (i) => `• ${i.qty}x ${i.name} (${i.unit || 'un'}) — ${formatBRL(i.price * i.qty)}`
      )
      const msg = encodeURIComponent(
        [
          `*Olá! Vim pelo catálogo da ${store.name}*`,
          '',
          ...(customerName ? [`Pedido de: ${customerName}`, ''] : []),
          'Gostaria de orçar os seguintes produtos:',
          '',
          ...lines,
          '',
          `*Total aproximado: ${formatBRL(cartTotal)}*`,
          '',
          'Aguardo retorno. Obrigado(a)! 🧡',
        ].join('\n')
      )
      if (store.whatsappNumber) {
        window.open(`https://wa.me/${store.whatsappNumber}?text=${msg}`, '_blank')
      }
      // Registra o pedido no banco (não bloqueia a UI)
      fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slug: store.slug,
          customerName,
          items: cart,
          total: cartTotal,
        }),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(() => toast.success('Pedido registrado! O vendedor recebeu sua lista.'))
        .catch(() =>
          toast.error('O WhatsApp abriu, mas não foi possível registrar o pedido.')
        )
    },
    [store, cart, cartTotal]
  )

  const openDetail = useCallback((p: Product) => {
    setDetail(p)
    setDetailOpen(true)
  }, [])

  // Estados de loading / erro
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
      </div>
    )
  }
  if (error || !store) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-mist px-5 text-center">
        <p className="text-lg font-bold text-ink">{error || 'Catálogo não encontrado.'}</p>
        <Link href="/">
          <Button variant="outline" className="gap-2">
            <ArrowLeft className="h-4 w-4" />
            Voltar ao início
          </Button>
        </Link>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen flex flex-col bg-mist"
      style={{ ['--brand' as string]: store.primaryColor } as React.CSSProperties}
    >
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-medium text-steel transition hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Início</span>
          </Link>

          <div className="flex items-center gap-2">
            {store.logoUrl ? (
              <img src={store.logoUrl} alt={store.name} className="h-7 w-7 rounded-md object-contain" />
            ) : (
              <span className="flex h-7 w-7 items-center justify-center rounded-md text-sm font-black text-white" style={{ backgroundColor: store.primaryColor }}>
                {store.name.charAt(0)}
              </span>
            )}
            <span className="text-sm font-bold text-ink">{store.name}</span>
          </div>

          {/* Toggle modo */}
          <div className="flex items-center gap-1 rounded-full border border-line bg-white p-0.5">
            <button
              onClick={() => setMode('revista')}
              aria-label="Modo revista"
              className={`flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold transition ${
                mode === 'revista' ? 'text-white' : 'text-steel hover:text-ink'
              }`}
              style={mode === 'revista' ? { backgroundColor: store.primaryColor } : {}}
            >
              <BookOpenText className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Revista</span>
            </button>
            <button
              onClick={() => setMode('lista')}
              aria-label="Modo lista"
              className={`flex h-8 items-center gap-1 rounded-full px-3 text-xs font-semibold transition ${
                mode === 'lista' ? 'text-white' : 'text-steel hover:text-ink'
              }`}
              style={mode === 'lista' ? { backgroundColor: store.primaryColor } : {}}
            >
              <ListOrdered className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Lista</span>
            </button>
          </div>
        </div>
      </header>

      {/* Busca + categorias */}
      {products.length > 0 && (
        <div className="mx-auto w-full max-w-3xl px-4 pt-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-steel" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar produto..."
              className="h-11 bg-white pl-10"
              aria-label="Buscar produto"
            />
          </div>
          {categories.length > 0 && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1 scrollbar-thin">
              <button
                onClick={() => setActiveCategory('todas')}
                className={`h-9 shrink-0 rounded-full border px-4 text-xs font-bold transition ${
                  activeCategory === 'todas'
                    ? 'border-transparent text-white shadow-sm'
                    : 'border-line bg-white text-steel hover:text-ink'
                }`}
                style={activeCategory === 'todas' ? { backgroundColor: store.primaryColor } : {}}
              >
                Todas
              </button>
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveCategory(c)}
                  className={`h-9 shrink-0 rounded-full border px-4 text-xs font-bold transition ${
                    activeCategory === c
                      ? 'border-transparent text-white shadow-sm'
                      : 'border-line bg-white text-steel hover:text-ink'
                  }`}
                  style={activeCategory === c ? { backgroundColor: store.primaryColor } : {}}
                >
                  {c}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Conteúdo */}
      <main className="flex-1 px-4 py-5 pb-28">
        {products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <BookOpenText className="h-10 w-10 text-neutral-300" />
            <p className="mt-3 text-sm text-steel">Nenhum produto ativo no catálogo ainda.</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <Search className="h-10 w-10 text-neutral-300" />
            <p className="mt-3 text-sm font-semibold text-ink">Nada encontrado</p>
            <p className="mt-1 text-sm text-steel">
              Tente outro termo ou toque em &ldquo;Todas&rdquo; nas categorias.
            </p>
          </div>
        ) : mode === 'revista' ? (
          <Flipbook
            key={filteredProducts.map((p) => p.id).join('|')}
            store={store}
            products={filteredProducts}
            onAdd={addToCart}
            onOpen={openDetail}
          />
        ) : (
          <ScrollList
            store={store}
            products={filteredProducts}
            onAdd={addToCart}
            onOpen={openDetail}
          />
        )}
      </main>

      {/* Barra flutuante do orçamento (action bar fixa no rodapé) */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-3">
          <button
            onClick={() => setCartOpen(true)}
            className="relative flex h-12 w-12 items-center justify-center rounded-xl text-white shadow-md"
            style={{ backgroundColor: store.primaryColor }}
            aria-label="Abrir orçamento"
          >
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-white px-1 text-[11px] font-black text-brand shadow">
                {cartCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setCartOpen(true)}
            className="flex flex-1 flex-col items-start"
          >
            <span className="text-xs font-medium text-steel">
              {cartCount > 0 ? `${cartCount} ${cartCount === 1 ? 'item' : 'itens'}` : 'Orçamento vazio'}
            </span>
            <span className="text-base font-black leading-tight" style={{ color: store.primaryColor }}>
              {cartCount > 0 ? formatBRL(cartTotal) : 'Toque para ver'}
            </span>
          </button>
          <Button
            onClick={() => sendOrder()}
            disabled={cart.length === 0}
            className="h-12 gap-2 px-5 font-bold text-white"
            style={{ backgroundColor: cart.length > 0 ? '#25D366' : undefined }}
          >
            <MessageCircle className="h-5 w-5" />
            <span className="hidden sm:inline">Enviar no WhatsApp</span>
            <span className="sm:hidden">WhatsApp</span>
          </Button>
        </div>
      </div>

      {/* Drawer do carrinho */}
      <CartDrawer
        open={cartOpen}
        onOpenChange={setCartOpen}
        store={store}
        items={cart}
        onInc={incQty}
        onDec={decQty}
        onRemove={removeItem}
        onClear={clearCart}
        onSendOrder={sendOrder}
      />

      {/* Modal de detalhe do produto */}
      <ProductDetailModal
        key={detail?.id ?? 'none'}
        store={store}
        product={detail}
        open={detailOpen}
        onOpenChange={setDetailOpen}
        onAdd={addToCart}
      />
    </div>
  )
}
