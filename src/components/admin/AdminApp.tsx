'use client'

import { useEffect, useState } from 'react'
import { Loader2 } from 'lucide-react'
import { AdminLogin } from './AdminLogin'
import { AdminDashboard } from './AdminDashboard'

type SessionStore = { id: string; name: string; slug: string; email: string } | null

export function AdminApp() {
  const [store, setStore] = useState<SessionStore | undefined>(undefined)

  useEffect(() => {
    fetch('/api/auth/login', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => setStore(data.store ?? null))
      .catch(() => setStore(null))
  }, [])

  if (store === undefined) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-mist">
        <Loader2 className="h-8 w-8 animate-spin text-neutral-400" />
      </div>
    )
  }

  if (store === null) {
    return <AdminLogin onLogin={(s) => setStore(s)} />
  }

  return <AdminDashboard store={store} onLogout={() => setStore(null)} />
}
