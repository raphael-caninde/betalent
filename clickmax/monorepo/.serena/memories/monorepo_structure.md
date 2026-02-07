# Clickmax Monorepo Structure

## Directory Layout
```
monorepo/
├── servers/          # Backend services (*-api, *-worker)
├── web/             # Frontend applications
├── models/          # Database models (source of truth)
├── sdk/             # Auto-generated TypeScript SDKs
├── libs/            # Shared libraries
├── packages/        # Domain-specific packages
├── design/          # Design system
├── events/          # Event type definitions
├── infra/           # Infrastructure config
└── base/            # Core utilities
```

## Package Naming Conventions
- Backend: `@clickmax/<domain>` or `@clickmax/<domain>-api`
- Workers: `@clickmax/<domain>-worker`
- Models: `@clickmax/models`
- Libraries: `@clickmax/<lib-name>`
- SDKs: `@clickmax/<domain>-sdk`
- Frontend: `@clickmax/web-<app>`

## Backend Services (servers/)
- **affiliates**: Affiliate program management
- **payments-api**: Payment processing API
- **flows-api**: Workflow automation API
- **hermes-worker**: Messaging background jobs
- **payments-worker**: Payment background jobs
- **admin**: Admin panel backend
- **crm**: Customer relationship management API
- **temis**: Delivery service
- **products**: Product catalog API
- **funnels-api**: Sales funnel API
- **editor**: Page builder API
- **hermes-api**: Messaging API
- **flows-worker**: Workflow background jobs

## Frontend Applications (web/)
- **flows**: Workflow management UI
- **funnels**: Sales funnel builder
- **admin**: Admin dashboard
- **payments**: Payment processing UI
- **user**: User dashboard
- **delivery**: Content delivery UI
- **editor**: Visual page builder

## Shared Libraries (libs/)
- **api-utils**: Common API utilities
- **storage**: File storage handling
- **auth**: Authentication utilities
- **queues**: Queue management (BullMQ)
- **sentry**: Error tracking
- **constants**: Shared constants
- **clickhouse**: Analytics database client