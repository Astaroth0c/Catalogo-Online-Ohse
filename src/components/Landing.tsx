'use client'

import Link from 'next/link'
import { BookOpenText, LayoutDashboard, ShoppingBag, Smartphone, QrCode, MessageCircle, Sparkles } from 'lucide-react'

export function Landing() {
  return (
    <div className="min-h-screen flex flex-col bg-mist text-ink">
      {/* Hero */}
      <main className="flex-1">
        <section className="relative overflow-hidden">
          {/* Glow de fundo */}
          <div className="pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-brand/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 -left-32 h-96 w-96 rounded-full bg-brand/10 blur-3xl" />

          <div className="relative mx-auto max-w-6xl px-5 pt-16 pb-12 sm:pt-24">
            <div className="flex items-center gap-2 text-sm font-medium text-brand">
              <Sparkles className="h-4 w-4" />
              <span>Catálogo Digital · Revista de Ofertas</span>
            </div>

            <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight tracking-tight text-ink sm:text-6xl">
              Seu catálogo de ofertas como uma{' '}
              <span className="bg-gradient-to-r from-brand to-accent-brand bg-clip-text text-transparent">
                revista digital
              </span>{' '}
              que vende pelo WhatsApp.
            </h1>

            <p className="mt-5 max-w-2xl text-lg text-steel">
              Painel administrativo para cadastrar produtos, logo e cores da marca.
              O cliente abre o link no navegador do celular e folheia a revista com efeito 3D,
              monta o orçamento e envia direto no seu WhatsApp — sem baixar app nenhum.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href="/?admin=1"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-ink px-6 text-base font-semibold text-white shadow-lg transition hover:bg-ink/90"
              >
                <LayoutDashboard className="h-5 w-5" />
                Entrar no Painel
              </Link>
              <Link
                href="/?store=ohse"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-brand px-6 text-base font-semibold text-white shadow-lg transition hover:bg-brand/90"
              >
                <BookOpenText className="h-5 w-5" />
                Ver Catálogo Demo
              </Link>
            </div>

            <p className="mt-4 text-sm text-steel">
              Acesso restrito à equipe autorizada.
            </p>
          </div>
        </section>

        {/* Cards de funcionalidades */}
        <section className="mx-auto max-w-6xl px-5 pb-20">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <Feature
              icon={<BookOpenText className="h-6 w-6" />}
              title="Revista com efeito 3D"
              desc="Folhear com o dedo, como uma revista de verdade. Com botão pra trocar pro modo rolagem fluida."
            />
            <Feature
              icon={<ShoppingBag className="h-6 w-6" />}
              title="Carrinho de orçamento"
              desc="Cliente escolhe os produtos e o sistema monta a lista com quantidades e total."
            />
            <Feature
              icon={<MessageCircle className="h-6 w-6" />}
              title="Pedido no WhatsApp"
              desc="Um toque e a lista formatada cai direto no seu número, pronta pra fechar a venda."
            />
            <Feature
              icon={<LayoutDashboard className="h-6 w-6" />}
              title="Painel administrativo"
              desc="Suba a logo, escolha as cores da marca e cadastre produtos com foto e preço."
            />
            <Feature
              icon={<QrCode className="h-6 w-6" />}
              title="Link + QR Code"
              desc="Gere o link exclusivo e o QR Code do catálogo pra divulgar onde quiser."
            />
            <Feature
              icon={<Smartphone className="h-6 w-6" />}
              title="100% no navegador"
              desc="Funciona direto no celular do cliente, sem instalar nada. Rápido e leve."
            />
          </div>
        </section>
      </main>

      {/* Footer fixo */}
      <footer className="mt-auto border-t border-line bg-white">
        <div className="mx-auto max-w-6xl px-5 py-6 text-center text-sm text-steel">
          Feito com Next.js · Catálogo Digital Ohse Distribuidora © {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  )
}

function Feature({ icon, title, desc }: { icon: React.ReactNode; title: string; desc: string }) {
  return (
    <div className="group rounded-2xl border border-line bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/15 text-brand">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-bold text-ink">{title}</h3>
      <p className="mt-1.5 text-sm leading-relaxed text-steel">{desc}</p>
    </div>
  )
}
