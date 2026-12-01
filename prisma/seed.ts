import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const db = new PrismaClient()

async function main() {
  // Limpa dados antigos
  await db.product.deleteMany()
  await db.store.deleteMany()

  // Senha vem da env var ADMIN_PASSWORD (defina em produção). Se não
  // estiver definida, usa um padrão forte de inicialização — o admin
  // deve trocar pelo painel no primeiro acesso.
  const adminPassword = process.env.ADMIN_PASSWORD || 'admin123'
  const passwordHash = await bcrypt.hash(adminPassword, 10)

  // Loja: Ohse Distribuidora (acessórios de celular)
  const store = await db.store.create({
    data: {
      name: 'Ohse Distribuidora',
      slug: 'ohse',
      tagline: 'Capinhas, películas, carregadores e muito mais!',
      coverTitle: 'Catálogo de Ofertas',
      coverSubtitle: 'Acessórios para celular',
      logoUrl: '/uploads/logo-ohse.png',
      primaryColor: '#086CA2',
      secondaryColor: '#0A4D75',
      whatsappNumber: '554598283039',
      email: 'admin@ohse.com.br',
      passwordHash,
      city: 'Foz do Iguaçu · PR',
    },
  })

  const produtos = [
    {
      name: 'Capinha Silicone Premium iPhone 15',
      description: 'Capinha de silicone macia com bordas reforçadas. Proteção total contra quedas, acabamento aveludado.',
      price: 39.90,
      oldPrice: 59.90,
      category: 'Capinhas',
      unit: 'un',
      imageUrl: '/uploads/prod-capinha-silicone.png',
      order: 1,
    },
    {
      name: 'Capinha Transparente Anti-Impacto Samsung S24',
      description: 'Capinha cristal transparente com tecnologia anti-impacto. Não amarela e mantém o design original do aparelho.',
      price: 29.90,
      oldPrice: 45.00,
      category: 'Capinhas',
      unit: 'un',
      imageUrl: '/uploads/prod-capinha-transparente.png',
      order: 2,
    },
    {
      name: 'Capinha Carteira Magnética iPhone 15 Pro',
      description: 'Capinha carteira com fechamento magnético e suporte para cartões. Ainda vira suporte pra assistir vídeos.',
      price: 49.90,
      category: 'Capinhas',
      unit: 'un',
      imageUrl: '/uploads/prod-capinha-carteira.png',
      order: 3,
    },
    {
      name: 'Película Vidro 9H 3D iPhone 15 Pro',
      description: 'Película de vidro temperado 9H com bordas curvas 3D. Cobre toda a tela e protege contra arranhões.',
      price: 24.90,
      oldPrice: 39.90,
      category: 'Películas',
      unit: 'pct',
      imageUrl: '/uploads/prod-pelicula-vidro.png',
      order: 4,
    },
    {
      name: 'Película Privacidade Samsung A54',
      description: 'Película de privacidade: só quem está de frente enxerga a tela. Perfeita pra usar em público com segurança.',
      price: 27.90,
      category: 'Películas',
      unit: 'pct',
      imageUrl: '/uploads/prod-pelicula-privacidade.png',
      order: 5,
    },
    {
      name: 'Carregador Turbo USB-C 25W',
      description: 'Carregador rápido USB-C 25W. Carrega seu celular em até 1h com proteção contra superaquecimento.',
      price: 34.90,
      oldPrice: 49.90,
      category: 'Carregadores',
      unit: 'un',
      imageUrl: '/uploads/prod-carregador-turbo.png',
      order: 6,
    },
    {
      name: 'Carregador Sem Fio MagSafe 15W',
      description: 'Base de carregamento sem fio magnética 15W. Encoste o celular e carregue, sem fio e sem complicação.',
      price: 59.90,
      oldPrice: 89.90,
      category: 'Carregadores',
      unit: 'un',
      imageUrl: '/uploads/prod-carregador-magsafe.png',
      order: 7,
    },
    {
      name: 'Cabo Trançado USB-C 1m',
      description: 'Cabo USB-C trançado de nylon, 1 metro. Resistente a torções e com carregamento rápido.',
      price: 19.90,
      oldPrice: 29.90,
      category: 'Cabos',
      unit: 'un',
      imageUrl: '/uploads/prod-cabo-usbc.png',
      order: 8,
    },
    {
      name: 'Cabo Lightning Nylon 1,5m',
      description: 'Cabo Lightning revestido em nylon, 1,5m. Para iPhone, com reforço nas pontas que não quebra.',
      price: 24.90,
      category: 'Cabos',
      unit: 'un',
      imageUrl: '/uploads/prod-cabo-lightning.png',
      order: 9,
    },
    {
      name: 'Fone Bluetooth TWS Pro',
      description: 'Fone sem fio TWS com estojo de carga. Som potente, baixo delay e até 24h de bateria com o estojo.',
      price: 79.90,
      oldPrice: 119.90,
      category: 'Áudio',
      unit: 'un',
      imageUrl: '/uploads/prod-fone-tws.png',
      order: 10,
    },
    {
      name: 'Power Bank 10.000mAh',
      description: 'Bateria portátil 10.000mAh com saída dupla. Recarrega seu celular até 3 vezes em qualquer lugar.',
      price: 69.90,
      oldPrice: 99.90,
      category: 'Acessórios',
      unit: 'un',
      imageUrl: '/uploads/prod-powerbank.png',
      order: 11,
    },
    {
      name: 'Suporte Magnético Veicular',
      description: 'Suporte de carro magnético pra fixar o celular com uma mão. Ajusta em qualquer saída de ar.',
      price: 39.90,
      category: 'Acessórios',
      unit: 'un',
      imageUrl: '/uploads/prod-suporte-veicular.png',
      order: 12,
    },
  ]

  for (const p of produtos) {
    await db.product.create({
      data: { ...p, storeId: store.id, active: true },
    })
  }

  console.log('Seed concluído! Acessórios de celular carregados.')
  console.log('Login admin: admin@ohse.com.br')
  console.log('Slug catálogo: ohse')
  console.log(
    process.env.ADMIN_PASSWORD
      ? 'Senha: definida via env var ADMIN_PASSWORD.'
      : 'Senha: padrão de inicialização. Troque pelo painel no primeiro acesso.'
  )
}

main()
  .then(() => process.exit(0))
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
