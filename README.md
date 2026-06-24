![Preview](preview.png)

# 📊 Sales Dashboard

Fullstack-дашборд аналитики продаж — **Nuxt 3** + **NestJS** + **PostgreSQL** + **Vuetify 3**.

CRUD-управление товарами и заказами, аналитика выручки с графиками, фильтрация, пагинация, чистый SQL для отчётов.

## Архитектура

```
┌────────────────────────────┐
│  Frontend (Nuxt 3)         │
│  ├─ Vuetify 3 (UI)         │
│  ├─ Chart.js (графики)     │
│  ├─ Vue Router (pages/)    │
│  └─ useApi() composable    │
└────────────┬───────────────┘
             │ REST API
┌────────────▼───────────────┐
│  Backend (NestJS)          │
│  ├─ ProductsModule (CRUD)  │
│  ├─ OrdersModule (CRUD)    │
│  ├─ AnalyticsModule (SQL)  │
│  ├─ TypeORM + Entities     │
│  ├─ ValidationPipe + DTO   │
│  └─ DI / Modules           │
└────────────┬───────────────┘
             │
┌────────────▼───────────────┐
│  PostgreSQL 16             │
│  ├─ products               │
│  ├─ orders                 │
│  └─ order_items            │
└────────────────────────────┘
```

## Функционал

### Дашборд
- Карточки: всего заказов, выручка, средний чек
- График выручки за 30 дней (Chart.js, Line)
- Распределение заказов по статусу (Doughnut)

### Товары
- CRUD: создание, редактирование, удаление
- Поиск по названию/SKU (ILIKE)
- Фильтрация по категории
- Пагинация, сортировка

### Заказы
- Список заказов с позициями
- Фильтр по статусу (pending → processing → shipped → delivered)
- Изменение статуса через dropdown
- Пагинация по дате

### Аналитика (чистый SQL)
- Выручка по дням — `GROUP BY DATE(created_at)`
- Топ товаров — `JOIN order_items, GROUP BY product`
- Продажи по категориям — `GROUP BY category`
- Заказы по статусу — агрегация `COUNT`

## Стек

| Слой | Технология |
|------|------------|
| Frontend | Nuxt 3, Vue 3, TypeScript, Vuetify 3, Chart.js |
| Backend | NestJS, TypeORM, class-validator, DTO |
| БД | PostgreSQL 16 |
| Деплой | Docker, docker-compose |

## Быстрый старт

```bash
git clone https://github.com/alphcoder/sales-dashboard.git
cd sales-dashboard

# Через Docker (рекомендуется)
docker compose up -d

# Или вручную
# Backend
cd backend && npm install && npm run dev

# Frontend
cd frontend && npm install && npm run dev

# PostgreSQL должен быть запущен на localhost:5432
```

## API эндпоинты

| Метод | URL | Описание |
|-------|-----|----------|
| GET | /api/products | Список товаров (search, category, page) |
| POST | /api/products | Создать товар |
| PUT | /api/products/:id | Обновить товар |
| DELETE | /api/products/:id | Удалить товар |
| GET | /api/orders | Список заказов (status, dateFrom, dateTo) |
| POST | /api/orders | Создать заказ |
| PUT | /api/orders/:id/status | Изменить статус |
| GET | /api/analytics/summary | Сводка (заказы, выручка, ср. чек) |
| GET | /api/analytics/revenue | Выручка по дням |
| GET | /api/analytics/top-products | Топ товаров |
| GET | /api/analytics/sales-by-category | Продажи по категориям |

## Структура

```
sales-dashboard/
├── backend/
│   ├── src/
│   │   ├── main.ts
│   │   ├── app.module.ts
│   │   └── modules/
│   │       ├── products/    # Entity, Service, Controller, DTO
│   │       ├── orders/      # Entity, OrderItem, Service, Controller
│   │       └── analytics/   # SQL-отчёты (чистые запросы)
│   └── package.json
├── frontend/
│   ├── pages/
│   │   ├── index.vue        # Дашборд + графики
│   │   ├── products.vue     # CRUD товаров
│   │   └── orders.vue       # Управление заказами
│   ├── composables/
│   │   └── useApi.ts        # HTTP-клиент с дженериками
│   ├── plugins/vuetify.ts
│   ├── app.vue
│   └── nuxt.config.ts
├── docker-compose.yml
└── README.md
```

## Лицензия

MIT
