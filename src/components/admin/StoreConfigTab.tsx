'use client'

import { useRef, useState } from 'react'
import { ImagePlus, Loader2, Lock, Save, ShieldCheck, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import type { Store } from '@/lib/types'

export function StoreConfigTab({
  store,
  onSaved,
}: {
  store: Store
  onSaved: (s: Store) => void
}) {
  const [name, setName] = useState(store.name)
  const [tagline, setTagline] = useState(store.tagline ?? '')
  const [coverTitle, setCoverTitle] = useState(store.coverTitle ?? '')
  const [coverSubtitle, setCoverSubtitle] = useState(store.coverSubtitle ?? '')
  const [logoUrl, setLogoUrl] = useState(store.logoUrl ?? null)
  const [primaryColor, setPrimaryColor] = useState(store.primaryColor)
  const [secondaryColor, setSecondaryColor] = useState(store.secondaryColor)
  const [whatsappNumber, setWhatsappNumber] = useState(store.whatsappNumber ?? '')
  const [city, setCity] = useState(store.city ?? '')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  // Troca de senha
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [savingPassword, setSavingPassword] = useState(false)

  async function handleLogoUpload(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Erro ao enviar logo.')
        return
      }
      setLogoUrl(data.url)
      toast.success('Logo enviada.')
    } catch {
      toast.error('Erro ao enviar logo.')
    } finally {
      setUploading(false)
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error('Preencha todos os campos de senha.')
      return
    }
    if (newPassword.length < 6) {
      toast.error('A nova senha deve ter no mínimo 6 caracteres.')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('A confirmação não confere com a nova senha.')
      return
    }
    setSavingPassword(true)
    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Não foi possível alterar a senha.')
        return
      }
      toast.success('Senha alterada com sucesso!')
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      toast.error('Erro de conexão ao alterar a senha.')
    } finally {
      setSavingPassword(false)
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    try {
      const res = await fetch('/api/store', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          tagline,
          coverTitle,
          coverSubtitle,
          logoUrl,
          primaryColor,
          secondaryColor,
          whatsappNumber,
          city,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Erro ao salvar.')
        return
      }
      onSaved(data.store)
      toast.success('Configurações salvas!')
    } catch {
      toast.error('Erro ao salvar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="space-y-6">
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h2 className="text-xl font-black text-ink">Minha Loja</h2>
        <p className="text-sm text-steel">Logo, cores da marca e capa do catálogo</p>
      </div>

      {/* Logo */}
      <section className="rounded-2xl border border-line bg-white p-5">
        <h3 className="text-sm font-bold text-ink">Logo da marca</h3>
        <div className="mt-4 flex items-center gap-5">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-line bg-mist">
            {logoUrl ? (
              <img src={logoUrl} alt="Logo" className="h-full w-full object-contain" />
            ) : (
              <ImagePlus className="h-8 w-8 text-neutral-300" />
            )}
          </div>
          <div className="flex-1">
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0]
                if (f) handleLogoUpload(f)
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="gap-2"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {logoUrl ? 'Trocar logo' : 'Enviar logo'}
            </Button>
            <p className="mt-1 text-xs text-neutral-400">Recomendado: fundo transparente (PNG)</p>
          </div>
        </div>
      </section>

      {/* Identidade */}
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <h3 className="text-sm font-bold text-ink sm:col-span-2">Identidade</h3>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="name" className="text-sm font-semibold text-ink">
            Nome da loja
          </Label>
          <Input id="name" value={name} onChange={(e) => setName(e.target.value)} required />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="tagline" className="text-sm font-semibold text-ink">
            Slogan / legenda
          </Label>
          <Input
            id="tagline"
            value={tagline}
            onChange={(e) => setTagline(e.target.value)}
            placeholder="Ex: Ofertas que rendem, preços que cabem no bolso!"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="city" className="text-sm font-semibold text-ink">
            Cidade / região
          </Label>
          <Input
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Ex: São Paulo / SP"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="whatsapp" className="text-sm font-semibold text-ink">
            WhatsApp (com DDI e DDD)
          </Label>
          <Input
            id="whatsapp"
            value={whatsappNumber}
            onChange={(e) => setWhatsappNumber(e.target.value)}
            placeholder="5511999999999"
            inputMode="tel"
          />
          <p className="text-xs text-neutral-400">Ex: 55 + 11 + 999999999 (somente números)</p>
        </div>
      </section>

      {/* Capa do catálogo */}
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <h3 className="text-sm font-bold text-ink sm:col-span-2">Capa do catálogo</h3>
        <div className="space-y-2">
          <Label htmlFor="coverTitle" className="text-sm font-semibold text-ink">
            Título da capa
          </Label>
          <Input
            id="coverTitle"
            value={coverTitle}
            onChange={(e) => setCoverTitle(e.target.value)}
            placeholder="Ex: Catálogo de Ofertas"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="coverSubtitle" className="text-sm font-semibold text-ink">
            Subtítulo / mês
          </Label>
          <Input
            id="coverSubtitle"
            value={coverSubtitle}
            onChange={(e) => setCoverSubtitle(e.target.value)}
            placeholder="Ex: Outubro · 2025"
          />
        </div>
      </section>

      {/* Cores */}
      <section className="grid gap-4 rounded-2xl border border-line bg-white p-5 sm:grid-cols-2">
        <h3 className="text-sm font-bold text-ink sm:col-span-2">Cores da marca</h3>
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-ink">Cor primária</Label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={primaryColor}
              onChange={(e) => setPrimaryColor(e.target.value)}
              className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1"
            />
            <Input value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)} className="font-mono" />
          </div>
        </div>
        <div className="space-y-2">
          <Label className="text-sm font-semibold text-ink">Cor secundária</Label>
          <div className="flex items-center gap-3">
            <input
              type="color"
              value={secondaryColor}
              onChange={(e) => setSecondaryColor(e.target.value)}
              className="h-11 w-14 cursor-pointer rounded-lg border border-line bg-white p-1"
            />
            <Input value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)} className="font-mono" />
          </div>
        </div>
        {/* Prévia */}
        <div className="sm:col-span-2">
          <p className="mb-2 text-xs font-semibold uppercase text-steel">Prévia</p>
          <div
            className="flex items-center gap-3 rounded-xl p-4"
            style={{ backgroundColor: primaryColor, color: '#fff' }}
          >
            <div className="h-8 w-8 rounded-full" style={{ backgroundColor: secondaryColor }} />
            <span className="font-bold">{name || 'Sua Loja'}</span>
            <span className="ml-auto rounded-full px-3 py-1 text-xs font-semibold" style={{ backgroundColor: secondaryColor }}>
              Ver ofertas
            </span>
          </div>
        </div>
      </section>

      <div className="flex justify-end gap-3">
        <Button type="submit" disabled={saving} className="gap-2 bg-brand hover:bg-brand/90">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Salvar configurações
        </Button>
      </div>
    </form>

    {/* Segurança — formulário independente */}
    <form onSubmit={handleChangePassword} className="space-y-4 rounded-2xl border border-line bg-white p-5">
      <div className="flex items-center gap-2">
        <ShieldCheck className="h-5 w-5 text-brand" />
        <h3 className="text-sm font-bold text-ink">Segurança</h3>
      </div>
      <p className="text-xs text-steel">
        Troque sua senha de acesso ao painel. Use no mínimo 6 caracteres.
      </p>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-2">
          <Label htmlFor="currentPassword" className="text-sm font-semibold text-ink">
            Senha atual
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              id="currentPassword"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              className="pl-10"
              autoComplete="current-password"
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="newPassword" className="text-sm font-semibold text-ink">
            Nova senha
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              id="newPassword"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Mín. 6 caracteres"
              className="pl-10"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="confirmPassword" className="text-sm font-semibold text-ink">
            Confirmar nova
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <Input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Repita a nova senha"
              className="pl-10"
              autoComplete="new-password"
              required
              minLength={6}
            />
          </div>
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" disabled={savingPassword} className="gap-2 bg-brand hover:bg-brand/90">
          {savingPassword ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Alterar senha
        </Button>
      </div>
    </form>
  </div>
  )
}
