'use client'

import { useMemo, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import { Check, Copy, ExternalLink, QrCode, Share2, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { toast } from 'sonner'
import type { Store } from '@/lib/types'

export function ShareTab({ store }: { store: Store }) {
  const [copied, setCopied] = useState(false)

  const catalogUrl = useMemo(() => {
    if (typeof window === 'undefined') return `https://seu-site.com.br/?store=${store.slug}`
    return `${window.location.origin}/?store=${store.slug}`
  }, [store.slug])

  function handleCopy() {
    navigator.clipboard.writeText(catalogUrl)
    setCopied(true)
    toast.success('Link copiado!')
    setTimeout(() => setCopied(false), 2000)
  }

  async function handleNativeShare() {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Catálogo ${store.name}`,
          text: store.tagline || 'Confira nosso catálogo de ofertas!',
          url: catalogUrl,
        })
      } catch {
        // usuário cancelou
      }
    } else {
      handleCopy()
    }
  }

  function downloadQR() {
    const canvas = document.getElementById('catalog-qr') as HTMLCanvasElement | null
    if (!canvas) return
    const url = canvas.toDataURL('image/png')
    const a = document.createElement('a')
    a.href = url
    a.download = `qrcode-catalogo-${store.slug}.png`
    a.click()
    toast.success('QR Code baixado.')
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-ink">Compartilhar catálogo</h2>
        <p className="text-sm text-steel">
          Divulgue este link ou o QR Code para seus clientes
        </p>
      </div>

      {/* Link */}
      <section className="rounded-2xl border border-line bg-white p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <Share2 className="h-4 w-4 text-brand" />
          Link do catálogo
        </div>
        <p className="mt-1 text-sm text-steel">
          O cliente abre no navegador do celular, sem instalar nada.
        </p>
        <div className="mt-4 flex flex-col gap-2 sm:flex-row">
          <Input
            readOnly
            value={catalogUrl}
            className="flex-1 font-mono text-sm"
            onClick={(e) => e.currentTarget.select()}
          />
          <Button onClick={handleCopy} variant="outline" className="gap-2">
            {copied ? <Check className="h-4 w-4 text-green-600" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copiado!' : 'Copiar'}
          </Button>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          <a href={catalogUrl} target="_blank" rel="noreferrer">
            <Button variant="secondary" size="sm" className="gap-2">
              <ExternalLink className="h-4 w-4" />
              Abrir catálogo
            </Button>
          </a>
          <Button onClick={handleNativeShare} variant="outline" size="sm" className="gap-2">
            <Smartphone className="h-4 w-4" />
            Compartilhar
          </Button>
        </div>
      </section>

      {/* QR Code */}
      <section className="rounded-2xl border border-line bg-white p-5">
        <div className="flex items-center gap-2 text-sm font-bold text-ink">
          <QrCode className="h-4 w-4 text-brand" />
          QR Code do catálogo
        </div>
        <p className="mt-1 text-sm text-steel">
          Imprima e cole na sua loja, ou mande nas redes sociais. O cliente só aponta a câmera.
        </p>

        <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-start sm:gap-6">
          <div className="rounded-2xl border-2 border-ink bg-white p-4">
            <QRCodeCanvas
              id="catalog-qr"
              value={catalogUrl}
              size={184}
              level="M"
              marginSize={0}
            />
          </div>
          <div className="flex-1">
            <p className="text-sm text-steel">
              Aponte a câmera do celular para abrir o catálogo.
            </p>
            <Button onClick={downloadQR} variant="outline" size="sm" className="mt-3 gap-2">
              <QrCode className="h-4 w-4" />
              Baixar QR Code (PNG)
            </Button>
          </div>
        </div>
      </section>

      {/* Resumo */}
      <section className="rounded-2xl border border-line bg-brand/10 p-5">
        <p className="text-sm leading-relaxed text-brand">
          <strong>Dica:</strong> mande o link direto pro grupo de clientes no WhatsApp ou imprima o
          QR Code e cole na sacola da entrega. Quanto mais fácil o acesso, mais pedidos você
          recebe. 🛍️
        </p>
      </section>
    </div>
  )
}
