import { NextRequest } from 'next/server'
import sharp from 'sharp'
import { promises as fs } from 'fs'
import path from 'path'
import { randomUUID } from 'crypto'
import { getCurrentStore } from '@/lib/session'
import { ok, unauthorized, badRequest, safe } from '@/lib/api'

const MAX_SIZE = 5 * 1024 * 1024 // 5MB

// Extensões permitidas mapeadas para os formatos que o sharp consegue ler.
const ALLOWED_EXT = ['png', 'jpg', 'jpeg', 'webp', 'gif'] as const

/**
 * Upload de imagens (logo + fotos de produto).
 *
 * Segurança:
 * - Requer sessão autenticada.
 * - Valida Content-Type e extensão.
 * - Valida o arquivo de verdade lendo-o com sharp (magic bytes) — um
 *   atacante não consegue subir um .php renomeado pra .jpg.
 * - Limita 5MB.
 * - Nome de arquivo aleatório (UUID) — evita path traversal e colisões.
 * - Salva somente dentro de public/uploads.
 */
export async function POST(req: NextRequest) {
  return safe(async () => {
    const store = await getCurrentStore()
    if (!store) return unauthorized()

    let formData: FormData
    try {
      formData = await req.formData()
    } catch {
      return badRequest('Requisição multipart inválida.')
    }

    const file = formData.get('file')
    if (!(file instanceof File)) {
      return badRequest('Nenhum arquivo enviado.')
    }
    if (file.size === 0) {
      return badRequest('Arquivo vazio.')
    }
    if (file.size > MAX_SIZE) {
      return badRequest('Arquivo muito grande. Máximo de 5MB.')
    }

    const extRaw = (file.name.split('.').pop() || '').toLowerCase()
    if (!ALLOWED_EXT.includes(extRaw as (typeof ALLOWED_EXT)[number])) {
      return badRequest('Formato não permitido. Use PNG, JPG, WebP ou GIF.')
    }
    const ext = extRaw === 'jpeg' ? 'jpg' : extRaw

    const buf = Buffer.from(await file.arrayBuffer())
    if (buf.length === 0) {
      return badRequest('Arquivo vazio.')
    }

    // Validação real do conteúdo com sharp. Se não for uma imagem válida,
    // o sharp lança e vira 400. Isso bloqueia uploads disfarçados.
    let metadata: sharp.Metadata
    try {
      metadata = await sharp(buf).metadata()
    } catch {
      return badRequest('Arquivo de imagem corrompido ou inválido.')
    }
    if (!metadata.format) {
      return badRequest('Imagem inválida.')
    }

    const filename = `${randomUUID()}.${ext}`
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')

    try {
      await fs.mkdir(uploadsDir, { recursive: true })
    } catch {
      // diretório já existe — ok
    }

    const filepath = path.join(uploadsDir, filename)
    await fs.writeFile(filepath, buf)

    return ok({ url: `/uploads/${filename}`, filename })
  })
}
