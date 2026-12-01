'use client'

import { useEffect, useRef, useState } from 'react'
import { ImagePlus, Loader2, Upload, X } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import { toast } from 'sonner'
import type { Product } from '@/lib/types'

export function ProductDialog({
  product,
  onClose,
  onSaved,
}: {
  product: Product | null
  onClose: () => void
  onSaved: () => void
}) {
  const isEdit = !!product
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [price, setPrice] = useState('')
  const [oldPrice, setOldPrice] = useState('')
  const [category, setCategory] = useState('')
  const [unit, setUnit] = useState('un')
  const [imageUrl, setImageUrl] = useState<string | null>(null)
  const [active, setActive] = useState(true)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (product) {
      setName(product.name)
      setDescription(product.description ?? '')
      setPrice(String(product.price))
      setOldPrice(product.oldPrice ? String(product.oldPrice) : '')
      setCategory(product.category ?? '')
      setUnit(product.unit ?? 'un')
      setImageUrl(product.imageUrl ?? null)
      setActive(product.active ?? true)
    } else {
      setName('')
      setDescription('')
      setPrice('')
      setOldPrice('')
      setCategory('')
      setUnit('un')
      setImageUrl(null)
      setActive(true)
    }
  }, [product])

  async function handleUpload(file: File) {
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Erro ao enviar imagem.')
        return
      }
      setImageUrl(data.url)
      toast.success('Imagem enviada.')
    } catch {
      toast.error('Erro ao enviar imagem.')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!name.trim() || !price) {
      toast.error('Preencha nome e preço.')
      return
    }
    setLoading(true)
    const payload = {
      name: name.trim(),
      description: description.trim() || null,
      price: parseFloat(price.replace(',', '.')),
      oldPrice: oldPrice ? parseFloat(oldPrice.replace(',', '.')) : null,
      category: category.trim() || null,
      unit: unit.trim() || null,
      imageUrl,
      active,
    }
    try {
      const res = isEdit
        ? await fetch(`/api/products/${product!.id}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
        : await fetch('/api/products', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
          })
      const data = await res.json()
      if (!res.ok) {
        toast.error(data.error || 'Erro ao salvar produto.')
        return
      }
      toast.success(isEdit ? 'Produto atualizado.' : 'Produto cadastrado.')
      onSaved()
    } catch {
      toast.error('Erro ao salvar produto.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{isEdit ? 'Editar produto' : 'Novo produto'}</DialogTitle>
          <DialogDescription>
            {isEdit ? 'Atualize os dados do produto.' : 'Cadastre um novo produto no catálogo.'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Imagem */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-ink">Foto do produto</Label>
            <div className="flex items-center gap-4">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl border border-line bg-mist">
                {imageUrl ? (
                  <img src={imageUrl} alt="Prévia" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-neutral-300">
                    <ImagePlus className="h-7 w-7" />
                  </div>
                )}
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl(null)}
                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                  >
                    <X className="h-3 w-3" />
                  </button>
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
                    if (f) handleUpload(f)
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
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {imageUrl ? 'Trocar foto' : 'Enviar foto'}
                </Button>
                <p className="mt-1 text-xs text-neutral-400">PNG, JPG ou WebP até 5MB</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="name" className="text-sm font-semibold text-ink">
                Nome *
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Refrigerante Cola 2L"
                required
              />
            </div>

            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="description" className="text-sm font-semibold text-ink">
                Descrição
              </Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detalhes do produto, formato da venda, etc."
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="price" className="text-sm font-semibold text-ink">
                Preço (R$) *
              </Label>
              <Input
                id="price"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="8.99"
                inputMode="decimal"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="oldPrice" className="text-sm font-semibold text-ink">
                Preço antigo (R$)
              </Label>
              <Input
                id="oldPrice"
                value={oldPrice}
                onChange={(e) => setOldPrice(e.target.value)}
                placeholder="11.90 (opcional)"
                inputMode="decimal"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category" className="text-sm font-semibold text-ink">
                Categoria
              </Label>
              <Input
                id="category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Ex: Bebidas"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit" className="text-sm font-semibold text-ink">
                Unidade
              </Label>
              <Input
                id="unit"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="un, cx, kg, pct"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl bg-mist p-3">
            <div>
              <p className="text-sm font-semibold text-ink">Aparecer no catálogo</p>
              <p className="text-xs text-steel">Se desligado, o cliente não vê o produto</p>
            </div>
            <Switch checked={active} onCheckedChange={setActive} />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading} className="gap-2 bg-brand hover:bg-brand/90">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
              {isEdit ? 'Salvar alterações' : 'Cadastrar produto'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
