'use client'

import { Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Landing } from '@/components/Landing'
import { AdminApp } from '@/components/admin/AdminApp'
import { CatalogView } from '@/components/catalog/CatalogView'

function Router() {
  const sp = useSearchParams()
  const store = sp.get('store')
  const admin = sp.get('admin')

  if (admin === '1') return <AdminApp />
  if (store) return <CatalogView key={store} slug={store} />
  return <Landing />
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-mist">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-line border-t-brand" />
        </div>
      }
    >
      <Router />
    </Suspense>
  )
}
