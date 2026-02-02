# AI Web Companion

Монорепо для браузерного расширения AI Web Companion.

## Структура

```
├── apps/
│   ├── extension/     # Chrome расширение (React + Vite)
│   └── backend/       # API сервер (NestJS)
├── packages/
│   └── shared/        # Общие типы и утилиты
└── docs/              # Документация
```

## Требования

- Node.js 20+
- pnpm 9+

## Установка

```bash
pnpm install
```

## Разработка

```bash
# Запустить все приложения
pnpm dev

# Запустить только backend
pnpm --filter @ai-companion/backend dev

# Запустить только extension
pnpm --filter @ai-companion/extension dev
```

## Сборка

```bash
pnpm build
```

## Технологии

| Компонент | Технология |
|-----------|------------|
| Extension | React + TypeScript + Vite |
| Backend | NestJS + Prisma |
| Database | PostgreSQL (Supabase) |
| AI | OpenAI GPT-4o-mini |
| Billing | Stripe |
