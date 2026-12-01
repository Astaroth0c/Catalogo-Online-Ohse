# Catálogo Ohse Distribuidora · Sistema de Revista Digital

Sistema web completo de catálogo de **acessórios de celular** (capinhas, películas, carregadores, cabos, fones, power banks, suportes) com **painel administrativo** + **revista digital com efeito de virar página** + **carrinho de orçamento** + **envio de pedido por WhatsApp** + **QR Code**.

## Stack
- Next.js 16 (App Router) + TypeScript
- Tailwind CSS 4 + shadcn/ui
- Prisma ORM + SQLite
- page-flip (efeito flipbook 3D) · qrcode.react · bcryptjs

## Como rodar localmente

```bash
# 1. Instalar dependências
bun install        # ou: npm install

# 2. Configurar banco (cria o SQLite e aplica o schema)
bun run db:push

# 3. Popular dados de exemplo (loja Ohse + 12 produtos + logo + cores da marca)
bun prisma/seed.ts

# 4. Rodar em desenvolvimento
bun run dev        # abre em http://localhost:3000
```

## Acessos

### Catálogo do cliente (público)
- URL: `http://localhost:3000/?store=ohse`
- O cliente folheia a revista, adiciona produtos ao orçamento e envia por WhatsApp.
- Dois modos: **Revista** (flipbook 3D) e **Lista** (rolagem vertical).

### Painel administrativo
- URL: `http://localhost:3000/?admin=1`
- Login: definido no banco de dados (seed inicial)
- **Troque a senha no primeiro acesso** pelo painel (Minha Loja → Segurança)

## Funcionalidades

### Painel admin
- **Produtos**: CRUD completo (nome, descrição, preço, preço antigo, foto, categoria, unidade), busca, ativar/desativar no catálogo, **duplicar produto**.
- **Pedidos**: histórico automático de todo orçamento enviado pelo WhatsApp, com nome do cliente, itens, valor, status (pendente/atendido) e exclusão.
- **Minha Loja**: upload da logo, seletor de cores da marca, slogan, WhatsApp, cidade, título da capa.
- **Segurança**: troca de senha (requer senha atual, mínimo 6 caracteres).
- **Compartilhar**: link exclusivo + QR Code (download em PNG) + compartilhar nativo.

### Catálogo do cliente
- Capa com a logo da marca e cores configuradas.
- Efeito 3D realista de virar página (arraste o dedo no celular).
- Modo alternativo de rolagem vertical (agrupado por categoria).
- **Busca por nome/descrição + filtro por categoria** (chips).
- **Modal de detalhe**: toque no produto para ver foto maior, descrição completa e escolher quantidade.
- Carrinho de orçamento com controle de quantidades e nome do cliente (opcional).
- Envio do pedido formatado direto no WhatsApp do vendedor **+ registro automático no painel**.
- Carrinho salvo no navegador (não se perde ao fechar).
- Título da página dinâmico com o nome da loja (SEO).

## Cores da marca (Ohse Distribuidora)
Toda em variações de azul (sem preto):
- Primária: `#086CA2` (azul da logo)
- Secundária: `#0A4D75` (azul profundo)
- Fundo: `#EAF4FB` (azul bem claro)
- Texto: `#0E2A3B` (azul escuro) e `#4A6B82` (muted)

Configuráveis pelo painel em **Minha Loja → Cores da marca**.

## Estrutura principal
```
prisma/schema.prisma        # Modelos Store + Product
prisma/seed.ts              # Dados de exemplo
src/app/api/                # Rotas: auth, store, products, upload, catalog/[slug]
src/components/admin/       # Painel administrativo
src/components/catalog/     # Flipbook, ScrollList, CartDrawer, CatalogView
src/components/Landing.tsx  # Página inicial
public/uploads/             # Logo + imagens de produtos
```

## Segurança
- **Senhas com hash bcrypt** (nunca em texto plano no banco).
- **Sessão com token HMAC assinado** — o cookie não guarda o ID puro, impossível forjar.
- **Cookie httpOnly + secure** (secure em produção, sameSite lax).
- **Rate limiting no login**: 5 tentativas por IP a cada 15 minutos (bloqueio anti-força-bruta).
- **Upload de imagens validado por magic bytes** (sharp) — bloqueia arquivos disfarçados.
- **Validação de entrada com Zod** em todas as rotas (preços, cores, tamanhos, formatos).
- **Nenhum dado sensível exposto**: `passwordHash` e `email` nunca retornados pela API pública.
- **Troca de senha** pelo painel (requer senha atual).
- **Erro handling completo**: todas as rotas envolvem try/catch; JSON inválido vira 400, não 500.
- **Variáveis de ambiente**:
  - `DATABASE_URL` — caminho do SQLite (padrão: `file:../db/custom.db`)
  - `ADMIN_PASSWORD` — senha inicial do admin no seed (opcional; padrão forte se omitido)
  - `SESSION_SECRET` — segredo do token HMAC (obrigatório em produção)

## Observações
- As imagens dos produtos e a logo estão em `public/uploads/` e podem ser trocadas pelo painel.
- O número de WhatsApp configurado é `554598283039` (+55 45 9828-3039) — ajuste no painel se necessário.
