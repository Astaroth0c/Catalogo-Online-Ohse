'use client'

import { useEffect, useRef, memo } from 'react'
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import type { Product, Store } from '@/lib/types'
import { formatBRL } from '@/lib/format'

// Importa o CSS do page-flip
import 'page-flip/src/Style/stPageFlip.css'

type FlipbookProps = {
  store: Store
  products: Product[]
  onAdd: (p: Product) => void
  onOpen?: (p: Product) => void
}

function FlipbookBase({ store, products, onAdd, onOpen }: FlipbookProps) {
  const parentRef = useRef<HTMLDivElement>(null)
  const pageFlipRef = useRef<any>(null)
  const totalRef = useRef<number>(0)
  const currentRef = useRef<number>(0) // índice atual (0-based)

  // Refs dos controles — atualizados direto no DOM (sem setState) pra não
  // disparar re-render do React durante o flip, o que quebrava o page-flip
  // (verso invisível / páginas instáveis).
  const counterRef = useRef<HTMLSpanElement>(null)
  const prevRef = useRef<HTMLButtonElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    let cancelled = false

    async function init() {
      if (!parentRef.current) return
      const { PageFlip } = await import('page-flip')
      if (cancelled || !parentRef.current) return

      const pf = new PageFlip(parentRef.current, {
        width: 360,
        height: 500,
        size: 'stretch',
        minWidth: 280,
        maxWidth: 440,
        minHeight: 400,
        maxHeight: 620,
        usePortrait: true,
        drawShadow: true,
        flippingTime: 550,
        useMouseEvents: true,
        swipeDistance: 30,
        showCover: true,
        clickEventForward: false,
        useOnlyPage: false,
      })

      const pages = Array.from(parentRef.current.querySelectorAll('[data-page]')) as HTMLElement[]
      pf.loadFromHTML(pages)

      const updateUI = (p: number) => {
        // p chega como 1-based; guardamos índice 0-based no currentRef
        currentRef.current = Math.max(0, p - 1)
        const total = totalRef.current
        if (counterRef.current) counterRef.current.textContent = `${p} / ${total}`
        // Estado visual via classe (NÃO usamos o atributo disabled, pois o
        // React não anexa listener em botão renderizado como disabled e
        // mutar o DOM depois não reanexa — o clique do "anterior" sumia).
        if (prevRef.current) prevRef.current.classList.toggle('opacity-40', p <= 1)
        if (nextRef.current) nextRef.current.classList.toggle('opacity-40', total > 0 && p >= total)
      }

      pf.on('init', () => {
        totalRef.current = pf.getPageCount()
        updateUI(1)
      })
      pf.on('flip', (e: any) => {
        // Atualiza só no DOM — sem setState, sem re-render.
        updateUI((e?.data ?? 0) + 1)
      })

      pageFlipRef.current = pf
      // fallback caso o evento init dispare antes do ref estar pronto
      totalRef.current = pf.getPageCount() || totalRef.current
      updateUI(1)
    }

    init()

    return () => {
      cancelled = true
      try {
        pageFlipRef.current?.destroy?.()
      } catch {
        // ignore
      }
      pageFlipRef.current = null
    }
  }, []) // init apenas uma vez — sem deps que mudam

  // flipNext/flipPrev. Guarda de limites usa getCurrentPageIndex (estável).
  const turnNext = () => {
    const pf = pageFlipRef.current
    if (!pf || !pf.getCurrentPageIndex) return
    if (pf.getCurrentPageIndex() < totalRef.current - 1) pf.flipNext()
  }
  const turnPrev = () => {
    const pf = pageFlipRef.current
    if (!pf || !pf.getCurrentPageIndex) return
    if (pf.getCurrentPageIndex() > 0) pf.flipPrev()
  }

  // Capa
  const Cover = (
    <div data-page className="pg" style={{ background: `linear-gradient(150deg, ${store.primaryColor}, ${store.secondaryColor})` }}>
      <div className="flex h-full w-full flex-col items-center justify-between p-6 text-white">
        <div className="mt-2 text-xs font-semibold uppercase tracking-widest opacity-80">
          {store.city || 'Catálogo'}
        </div>
        <div className="flex flex-col items-center gap-3">
          {store.logoUrl ? (
            <img
              src={store.logoUrl}
              alt={store.name}
              className="h-20 w-20 rounded-2xl bg-white/95 object-contain p-2 shadow-xl"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-white/95 text-3xl font-black" style={{ color: store.primaryColor }}>
              {store.name.charAt(0)}
            </div>
          )}
          <div className="text-center">
            <h1 className="text-2xl font-black leading-tight">{store.coverTitle || 'Catálogo de Ofertas'}</h1>
            {store.coverSubtitle && (
              <p className="mt-1 text-sm font-medium opacity-90">{store.coverSubtitle}</p>
            )}
          </div>
        </div>
        <div className="mb-2 text-center text-[11px] opacity-80">
          {store.tagline || 'Arraste para o lado para folhear'}
          <div className="mt-1 animate-pulse text-base">← →</div>
        </div>
      </div>
    </div>
  )

  // Página de produto
  const ProductPage = (p: Product) => (
    <div key={p.id} data-page className="pg bg-white">
      <div className="flex h-full w-full flex-col">
        {/* Imagem */}
        <div
          className="relative flex-1 overflow-hidden cursor-pointer"
          style={{ backgroundColor: '#EAF4FB' }}
          onClick={() => onOpen?.(p)}
          role="button"
          aria-label={`Ver detalhes de ${p.name}`}
        >
          {p.imageUrl ? (
            <img src={p.imageUrl} alt={p.name} className="h-full w-full object-cover" />
          ) : (
            <div
              className="flex h-full w-full items-center justify-center text-6xl font-black"
              style={{ color: store.primaryColor }}
            >
              {p.name.charAt(0)}
            </div>
          )}
          {p.category && (
            <span
              className="absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-bold text-white shadow"
              style={{ backgroundColor: store.primaryColor }}
            >
              {p.category}
            </span>
          )}
        </div>
        {/* Conteúdo */}
        <div className="p-4">
          <h2
            className="cursor-pointer text-lg font-black leading-tight text-ink hover:underline"
            onClick={() => onOpen?.(p)}
          >
            {p.name}
          </h2>
          {p.description && (
            <p className="mt-1 line-clamp-3 text-xs leading-relaxed text-steel">
              {p.description}
            </p>
          )}
          <div className="mt-3 flex items-end justify-between">
            <div>
              {p.oldPrice && (
                <p className="text-xs text-neutral-400 line-through">{formatBRL(p.oldPrice)}</p>
              )}
              <p className="text-2xl font-black" style={{ color: store.primaryColor }}>
                {formatBRL(p.price)}
              </p>
              <p className="text-[11px] text-steel">/ {p.unit || 'un'}</p>
            </div>
            <button
              onClick={() => onAdd(p)}
              className="flex h-11 items-center gap-1.5 rounded-full px-4 text-sm font-bold text-white shadow-md transition active:scale-95"
              style={{ backgroundColor: store.primaryColor }}
            >
              <Plus className="h-4 w-4" />
              Orçar
            </button>
          </div>
        </div>
      </div>
    </div>
  )

  // Contracapa
  const BackCover = (
    <div data-page className="pg" style={{ background: `linear-gradient(150deg, ${store.secondaryColor}, ${store.primaryColor})` }}>
      <div className="flex h-full w-full flex-col items-center justify-center gap-4 p-6 text-center text-white">
        <h2 className="text-2xl font-black">{store.name}</h2>
        <p className="text-sm opacity-80">Vamos fechar seu pedido?</p>
        <div className="rounded-2xl bg-white/10 px-5 py-4 text-sm">
          <p className="font-semibold">Monte seu orçamento</p>
          <p className="mt-1 opacity-80">e envie direto no nosso WhatsApp</p>
        </div>
        {store.city && <p className="text-xs opacity-70">{store.city}</p>}
        <p className="text-[11px] opacity-60">Obrigado pela preferência! 🧡</p>
      </div>
    </div>
  )

  return (
    <div className="flex flex-col items-center">
      <div className="flipbook-shell w-full max-w-[440px]">
        <div ref={parentRef} className="flipbook-parent">
          {Cover}
          {products.map(ProductPage)}
          {BackCover}
        </div>
      </div>

      {/* Controles */}
      <div className="mt-4 flex w-full max-w-[440px] items-center justify-between gap-2">
        <button
          ref={prevRef}
          onClick={turnPrev}
          className="flip-nav flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:bg-mist"
          aria-label="Página anterior"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <span ref={counterRef} className="text-sm font-semibold text-steel">
          1 / 0
        </span>
        <button
          ref={nextRef}
          onClick={turnNext}
          className="flip-nav flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white text-ink shadow-sm transition hover:bg-mist"
          aria-label="Próxima página"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>
    </div>
  )
}

export const Flipbook = memo(FlipbookBase)
