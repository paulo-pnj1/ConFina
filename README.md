# Crédito Invisível

Plataforma digital de gestão de crédito informal para lojas angolanas.

## Stack

| Camada | Tecnologia |
|---|---|
| Backend | NestJS 10 + TypeScript |
| ORM | Prisma 5 + PostgreSQL 16 |
| Cache | Redis 7 |
| Eventos | RabbitMQ 3 |
| Auth | JWT + Argon2 |
| Docs API | Swagger / OpenAPI |
| Frontend | Next.js 14 + TypeScript |
| Estilos | Tailwind CSS 3 |
| Estado global | Zustand 4 |
| Data fetching | React Query (TanStack) v5 |
| Forms | React Hook Form + Zod |
| Infra | Docker + Docker Compose |

## Arranque rápido

### Com Docker (recomendado)

```bash
# 1. Clonar e entrar na pasta
git clone <repo> credito-invisivel
cd credito-invisivel

# 2. Copiar variáveis de ambiente
cp backend/.env.example backend/.env

# 3. Subir todos os serviços
docker-compose up -d

# 4. Executar migrações e seed
docker exec ci_backend npx prisma migrate dev
docker exec ci_backend npx ts-node prisma/seed.ts

# 5. Aceder
# Frontend:  http://localhost:3000
# Backend:   http://localhost:3001
# Swagger:   http://localhost:3001/api/docs
# RabbitMQ:  http://localhost:15672 (credito/credito_secret)
```

### Sem Docker (desenvolvimento local)

```bash
# Pré-requisitos: PostgreSQL, Redis, Node 22

# Backend
cd backend
cp .env.example .env
# editar .env com as suas credenciais
npm install
npx prisma migrate dev
npx ts-node prisma/seed.ts
npm run start:dev

# Frontend (novo terminal)
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

## Credenciais de teste (seed)

| Campo | Valor |
|---|---|
| Telefone | 923000000 |
| Palavra-passe | Admin@123 |
| Loja | Mercearia São João |

## Estrutura do projecto

```
credito-invisivel/
├── backend/                    # NestJS API
│   ├── prisma/
│   │   ├── schema.prisma       # 12 modelos de dados
│   │   └── seed.ts             # Dados de teste
│   └── src/
│       ├── modules/
│       │   ├── auth/           # JWT + RBAC
│       │   ├── customer/       # Gestão de clientes
│       │   ├── debt/           # Fiado digital
│       │   ├── payment/        # Pagamentos
│       │   ├── score/          # Score Engine (coração)
│       │   │   ├── calculator/ # Agregador de scores
│       │   │   └── strategies/ # Debt, Kixikila, Loan
│       │   ├── store/          # Gestão de lojas
│       │   ├── insurance/      # Seguro de crédito
│       │   ├── kixikila/       # Poupança colectiva
│       │   ├── loan/           # Microcrédito
│       │   └── notification/   # SMS / WhatsApp
│       ├── events/             # RabbitMQ Event Bus
│       ├── database/           # Prisma + Redis services
│       └── guards/             # JWT + Roles guards
│
├── frontend/                   # Next.js 14 App Router
│   └── src/
│       ├── app/
│       │   ├── dashboard/      # Dashboard principal
│       │   ├── clientes/       # Gestão de clientes
│       │   ├── fiado/          # Fiado digital
│       │   ├── score/          # Score Engine UI
│       │   ├── rede/           # Rede de reputação
│       │   └── alertas/        # Central de alertas
│       ├── components/
│       │   ├── ui/             # Design system components
│       │   └── layout/         # Sidebar + AppLayout
│       ├── hooks/              # React Query hooks
│       ├── services/           # API service layer
│       ├── store/              # Zustand stores
│       ├── types/              # TypeScript types
│       └── utils/              # Formatters, helpers
│
└── docker-compose.yml          # PostgreSQL + Redis + RabbitMQ + Apps
```

## API Endpoints principais

```
POST /api/v1/auth/register      - Registar loja + dono
POST /api/v1/auth/login         - Login
GET  /api/v1/auth/me            - Utilizador autenticado

GET  /api/v1/customers          - Listar clientes (com filtros)
POST /api/v1/customers          - Criar cliente
GET  /api/v1/customers/network/search?q= - Pesquisa na rede

GET  /api/v1/debts              - Listar fiados
POST /api/v1/debts              - Criar fiado
GET  /api/v1/debts/dashboard/stats - Stats do dashboard

POST /api/v1/payments           - Registar pagamento

GET  /api/v1/score/customer/:id - Score do cliente (cached)
POST /api/v1/score/customer/:id/recalculate - Forçar recálculo
GET  /api/v1/score/leaderboard  - Ranking de scores

POST /api/v1/insurance          - Criar apólice de seguro
POST /api/v1/insurance/:id/claim - Acionar seguro

POST /api/v1/kixikila/groups    - Criar grupo kixikila
POST /api/v1/loans              - Criar microcrédito
```

## Score Engine

A pontuação de cada cliente (0–100) é calculada com base em:

| Evento | Delta |
|---|---|
| Pagamento pontual | +5 |
| Pagamento em atraso | -10 |
| Incumprimento | -30 |
| Kixikila completa | +20 |
| Default kixikila | -25 |
| Microcrédito pago | +25 |
| Default microcrédito | -35 |
| Por loja com dívida em atraso (rede) | -15 |

| Score | Classificação |
|---|---|
| 75–100 | Confiável |
| 45–74 | Médio risco |
| 20–44 | Alto risco |
| 0–19 | Incumprimento |

Scores são cached no Redis (60s TTL) e recalculados automaticamente via RabbitMQ a cada evento relevante.
