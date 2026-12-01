'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { BookOpenText, ClipboardList, ExternalLink, LogOut, Package, Settings, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { ProductsTab } from './ProductsTab'
import { OrdersTab } from './OrdersTab'
import { StoreConfigTab } from './StoreConfigTab'
import { ShareTab } from './ShareTab'
import type { Store } from '@/lib/types'

type SessionStore = { id: string; name: string; slug: string; email: string }

type Tab = 'products' | 'orders' | 'store' | 'share'

export function AdminDashboard({ store, onLogout }: { store: SessionStore; onLogout: () => void }) {
  const [tab, setTab] = useState<Tab>('products')
  const [storeData, setStoreData] = useState<Store | null>(null)

  useEffect(() => {
    fetch('/api/store', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((data) => setStoreData(data.store))
      .catch(() => {
        toast.error('Não foi possível carregar os dados da loja.')
      })
  }, [])

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' })
    toast.success('Sessão encerrada.')
    onLogout()
  }

  const navItems: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'products', label: 'Produtos', icon: <Package className="h-5 w-5" /> },
    { id: 'orders', label: 'Pedidos', icon: <ClipboardList className="h-5 w-5" /> },
    { id: 'store', label: 'Minha Loja', icon: <Settings className="h-5 w-5" /> },
    { id: 'share', label: 'Compartilhar', icon: <Share2 className="h-5 w-5" /> },
  ]

  return (
    <div className="min-h-screen flex flex-col bg-mist">
      {/* Topbar */}
      <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand text-white">
              <BookOpenText className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <p className="text-sm font-black text-ink">{storeData?.name ?? 'Ohse'}</p>
              <p className="text-xs text-steel">Painel administrativo</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href={`/?store=${store.slug}`} target="_blank">
              <Button variant="outline" size="sm" className="gap-2">
                <ExternalLink className="h-4 w-4" />
                <span className="hidden sm:inline">Ver catálogo</span>
              </Button>
            </Link>
            <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-2 text-steel">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Sair</span>
            </Button>
          </div>
        </div>
      </header>

      {/* Tabs */}
      <div className="sticky top-[57px] z-20 border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-2">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setTab(item.id)}
              className={`flex items-center gap-2 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-semibold transition ${
                tab === item.id
                  ? 'border-brand text-brand'
                  : 'border-transparent text-steel hover:text-ink'
              }`}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-4 py-6">
        {tab === 'products' && <ProductsTab />}
        {tab === 'orders' && <OrdersTab />}
        {tab === 'store' && storeData && (
          <StoreConfigTab store={storeData} onSaved={(s) => setStoreData(s)} />
        )}
        {tab === 'share' && storeData && <ShareTab store={storeData} />}
        {tab === 'store' && !storeData && (
          <p className="py-20 text-center text-sm text-neutral-400">Carregando dados da loja…</p>
        )}
        {tab === 'share' && !storeData && (
          <p className="py-20 text-center text-sm text-neutral-400">Carregando…</p>
        )}
      </main>

      <footer className="mt-auto border-t border-line bg-white py-5 text-center text-xs text-neutral-400">
        Painel Ohse · {store.email}
      </footer>
    </div>
  )
}
