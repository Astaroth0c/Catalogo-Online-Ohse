export type Store = {
  id?: string
  name: string
  slug: string
  tagline?: string | null
  logoUrl?: string | null
  coverTitle?: string | null
  coverSubtitle?: string | null
  primaryColor: string
  secondaryColor: string
  whatsappNumber?: string | null
  email?: string
  passwordHash?: string
  city?: string | null
}

export type Product = {
  id: string
  storeId?: string
  name: string
  description?: string | null
  price: number
  oldPrice?: number | null
  imageUrl?: string | null
  category?: string | null
  unit?: string | null
  active?: boolean
  order?: number
}

export type CartItem = {
  id: string
  name: string
  price: number
  unit?: string | null
  qty: number
}

export type OrderItem = {
  id: string
  name: string
  price: number
  qty: number
  unit?: string | null
}

export type Order = {
  id: string
  customerName?: string | null
  items: OrderItem[]
  total: number
  status: 'pendente' | 'atendido' | string
  createdAt: string
}
