import { z } from 'zod'

/**
 * Schemas de validação centralizados com Zod.
 * Garantem que dados vindos do cliente nunca cheguem ao banco em formato
 * inesperado (NaN, strings gigantes, tipos errados, etc).
 */

const hexColor = z
  .string()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Cor inválida. Use o formato #RRGGBB.')

const priceNumber = z
  .number({ message: 'Preço inválido.' })
  .finite()
  .min(0, 'Preço não pode ser negativo.')
  .max(999999, 'Preço fora do intervalo permitido.')

const nonEmptyTrim = (max: number) =>
  z
    .string()
    .trim()
    .min(1, 'Obrigatório.')
    .max(max, `Máximo de ${max} caracteres.`)

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Email inválido.').max(200),
  password: z.string().min(1, 'Informe a senha.').max(200),
})

export const productCreateSchema = z.object({
  name: nonEmptyTrim(200),
  description: z.string().trim().max(1000).optional().nullable(),
  price: priceNumber,
  oldPrice: priceNumber.optional().nullable(),
  imageUrl: z.string().trim().max(500).optional().nullable(),
  category: z.string().trim().max(100).optional().nullable(),
  unit: z.string().trim().max(20).optional().nullable(),
  active: z.boolean().optional().default(true),
  order: z.number().int().min(0).max(999999).optional().default(0),
})

export const productUpdateSchema = productCreateSchema.partial()

export const storeUpdateSchema = z.object({
  name: nonEmptyTrim(200).optional(),
  tagline: z.string().trim().max(200).optional().nullable(),
  coverTitle: z.string().trim().max(200).optional().nullable(),
  coverSubtitle: z.string().trim().max(200).optional().nullable(),
  logoUrl: z.string().trim().max(500).optional().nullable(),
  primaryColor: hexColor.optional(),
  secondaryColor: hexColor.optional(),
  whatsappNumber: z
    .string()
    .trim()
    .regex(/^\d{10,15}$/, 'WhatsApp inválido. Use somente dígitos com DDI e DDD.')
    .optional()
    .nullable(),
  city: z.string().trim().max(120).optional().nullable(),
})

export const orderStatusSchema = z.object({
  status: z.enum(['pendente', 'atendido']),
})

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Informe a senha atual.').max(200),
  newPassword: z
    .string()
    .min(6, 'A nova senha deve ter no mínimo 6 caracteres.')
    .max(200, 'Senha muito longa.'),
})

export type LoginInput = z.infer<typeof loginSchema>
export type ProductCreateInput = z.infer<typeof productCreateSchema>
export type ProductUpdateInput = z.infer<typeof productUpdateSchema>
export type StoreUpdateInput = z.infer<typeof storeUpdateSchema>
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>

/** Valida dados. Retorna {ok, data} ou {ok:false, error}. */
export function validate<T>(schema: z.ZodType<T>, input: unknown):
  | { ok: true; data: T }
  | { ok: false; error: string } {
  const result = schema.safeParse(input)
  if (result.success) return { ok: true, data: result.data }
  const first = result.error.issues[0]
  return { ok: false, error: first?.message ?? 'Dados inválidos.' }
}
