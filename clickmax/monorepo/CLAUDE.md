<h1>Clickmax Monorepo: Architecture & Implementation Guide</h1>

This document serves as a comprehensive reference for the Clickmax monorepo, providing essential architecture patterns, code style, and implementation guidelines.

## Table of Contents

- [Table of Contents](#table-of-contents)
- [Executive Summary](#executive-summary)
- [Core Philosophy \& Principles](#core-philosophy--principles)
  - [Importable Architecture Documentations](#importable-architecture-documentations)
  - [The Type Safety Principle](#the-type-safety-principle)
  - [Domain-Driven Design](#domain-driven-design)
  - [Plugin Architecture](#plugin-architecture)
- [Monorepo Architecture Overview](#monorepo-architecture-overview)
  - [Directory Structure](#directory-structure)
  - [Package Naming](#package-naming)
- [Database Architecture](#database-architecture)
  - [Multi-Schema PostgreSQL](#multi-schema-postgresql)
  - [Model Conventions](#model-conventions)
- [Type Safety Architecture](#type-safety-architecture)
  - [Type Generation Flow](#type-generation-flow)
  - [Schema Helpers](#schema-helpers)
- [Backend Architecture Patterns](#backend-architecture-patterns)
  - [Plugin Structure](#plugin-structure)
  - [Service Pattern](#service-pattern)
  - [JSON Field Handling with fixInnerSnakeCase](#json-field-handling-with-fixinnersnakecase)
  - [Route Pattern](#route-pattern)
- [Frontend Architecture Patterns](#frontend-architecture-patterns)
  - [Feature-Sliced Design](#feature-sliced-design)
  - [Repository Pattern](#repository-pattern)
  - [React Query Integration](#react-query-integration)
- [Authentication \& Authorization](#authentication--authorization)
  - [Session-Based Auth](#session-based-auth)
  - [Authorization Flow](#authorization-flow)
- [Environment Management](#environment-management)
- [Queue \& Event Architecture](#queue--event-architecture)
  - [Queue Pattern (BullMQ)](#queue-pattern-bullmq)
  - [Event Dispatcher](#event-dispatcher)
- [API \& SDK Generation](#api--sdk-generation)
  - [OpenAPI Generation](#openapi-generation)
  - [Tracing Frontend to Backend](#tracing-frontend-to-backend)
- [Testing Architecture](#testing-architecture)
  - [Principles](#principles)
  - [Test Pattern](#test-pattern)
- [Development Workflow](#development-workflow)
  - [Setup](#setup)
  - [Daily Commands](#daily-commands)
  - [Git Workflow](#git-workflow)
- [Code Style \& Conventions](#code-style--conventions)
  - [Error Handling](#error-handling)
  - [Functions](#functions)
  - [Logging](#logging)
  - [Naming Conventions](#naming-conventions)
- [Common Implementation Patterns](#common-implementation-patterns)
  - [Pagination](#pagination)
  - [Soft Delete](#soft-delete)
  - [Search](#search)
  - [Query Execution Pattern](#query-execution-pattern)
- [Service Implementation Reference](#service-implementation-reference)
- [Conclusion](#conclusion)

---

## Executive Summary

Clickmax is a comprehensive all-in-one digital marketing platform built as a TypeScript monorepo providing:

- Sales page and checkout creation
- Lead and customer relationship management
- Affiliate program management
- Multi-channel messaging automation (WhatsApp, Telegram, Email)
- Payment processing
- Sales funnel and workflow automation

**Core Principles:**

1. **100% Type Safety**: Types defined once, used everywhere across network boundaries
2. **Domain-Driven Design**: Clear separation into business domains
3. **Plugin Architecture**: Everything is a composable plugin

**Technology Stack:**

- **Language**: TypeScript (100% of codebase)
- **Backend**: Fastify, Kysely, Prisma, PostgreSQL, Redis, BullMQ
- **Frontend**: React, Vite/Next.js, TanStack Router/Query
- **Infrastructure**: pnpm workspaces, Turborepo, Docker, Kubernetes

---

## Core Philosophy & Principles

### Importable Architecture Documentations

- **ARCHITECTURE.md**: Contains comprehensive technical details about the codebase structure, advanced implementation patterns, and deep architectural decisions.
  - Covers detailed technical insights about type flow, domain organization, database architecture, service patterns, frontend architecture, testing philosophy, and performance patterns
  - Recommended for developers seeking in-depth understanding of the monorepo's architectural design

### The Type Safety Principle

**Make TypeScript work for us, not against us:**

1. **Single Source of Truth**: Each type is defined exactly once
2. **Compile-Time Guarantees**: TypeScript compiler ensures correctness
3. **Zero Runtime Type Errors**: Validation at compile time and API boundaries
4. **Automated Type Propagation**: Database changes cascade through the entire system

**Type Flow:**

```
Prisma Schema → Kysely Types → TypeBox Schemas → OpenAPI → TypeScript SDK → Frontend
```

### Domain-Driven Design

Business domains:

- **api**: Core platform services, user management, authentication
- **crm**: Customer relationship management
- **hermes**: Multi-channel messaging
- **products**: Product catalog, offers
- **payments**: Payment processing
- **affiliates**: Affiliate program
- **editor**: Visual page builder
- **flows**: Workflow automation
- **funnels**: Sales funnel management
- **events**: Event tracking

### Plugin Architecture

Promotes modularity, reusability, testability, and composability.

---

## Monorepo Architecture Overview

### Directory Structure

```
monorepo/
├── aliases/          # Legacy compatibility (deprecated)
├── base/             # Core utilities
├── design/           # Design system
├── events/           # Event type definitions
├── infra/            # Infrastructure config
├── libs/             # Shared libraries
├── models/           # Database models (source of truth)
├── sdk/              # Auto-generated TypeScript SDKs
├── servers/          # Backend services (*-api, *-worker)
└── web/              # Frontend applications
```

### Package Naming

- Backend: `@clickmax/<domain>` or `@clickmax/<domain>-api`
- Workers: `@clickmax/<domain>-worker`
- Models: `@clickmax/models`
- Libraries: `@clickmax/<lib-name>`
- SDKs: `@clickmax/<domain>-sdk`
- Frontend: `@clickmax/web-<app>`

---

## Database Architecture

### Multi-Schema PostgreSQL

Single database with schema-per-domain:

```prisma
datasource db {
  provider   = "postgresql"
  url        = env("CLICKMAX_DB_URL")
  schemas    = ["affiliates", "crm", "api", "editor", "events",
                "flows", "funnels", "hermes", "payments", "products"]
  extensions = [citext(schema: "public")]
}
```

### Model Conventions

```prisma
model User {
  id        String   @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid
  email     String   @unique @db.Citext
  name      String   @db.VarChar(255)

  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @default(now()) @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")

  @@schema("api")
}
```

**Conventions:**

1. UUID primary keys with `gen_random_uuid()`
2. snake_case in DB, camelCase in code
3. Standard timestamps: `createdAt`, `updatedAt`, `deletedAt`
4. Soft deletes via `deletedAt`
5. Indexes on foreign keys and query fields

---

## Type Safety Architecture

### Type Generation Flow

1. **Prisma Schema** (source of truth)
2. **Kysely Types** (auto-generated by prisma-kysely)
3. **TypeBox Schemas** (manually maintained, validated with assertSchema)
4. **OpenAPI Spec** (generated from routes)
5. **TypeScript SDK** (generated by Orval)

### Schema Helpers

Core helpers in `models/src/base/schema.ts`:

```typescript
// Core Types
export const Uuid = Type.String({
  format: 'uuid',
  minLength: 36,
  maxLength: 36
});
export const DateSchema = Type.String({ format: 'date-time' });
export const NumericString = Type.String({ pattern: '^[-+]?\\d+$' });

// Validation
export const EmailSchema = Type.String({
  format: 'email',
  minLength: 5,
  maxLength: 255
});
export const TelephoneSchema = Type.String({
  pattern: '^\\d+$',
  maxLength: 20
});

// Utilities
export function Nullable<T>(schema: T) {
  return Type.Optional(Type.Union([schema, Type.Null()]));
}
export function MakeEnum<T>(enumObject: T) {
  return Type.Enum(enumObject);
}
export function assertSchema<X, Y>(
  t: X extends Y ? (Y extends X ? true : false) : false
) {}
```

---

## Backend Architecture Patterns

### Plugin Structure

```typescript
// servers/<domain>/src/plugin.ts
export const domainPlugin = tp(async (app) => {
  await app.register(sensiblePlugin);
  await app.register(corsPlugin, { origin: Env.CORS_ALLOW_ORIGIN });
  await app.register(authPlugin, { redisUrl: Env.REDIS_URL });
  await app.register(clickmaxKyselyPlugin, Env);
  await app.register(servicesPlugin);
  await app.register(routesPlugin);
  await app.register(medicusPlugin);
});
```

### Service Pattern

```typescript
export class LeadsService {
  constructor(
    private db: Kysely<ClickmaxDb>,
    private dispatcher: CrmDispatcher | null
  ) {}

  async createLead(
    data: CreateLeadInput,
    ownerId: string,
    log: FastifyBaseLogger | null
  ) {
    const [ok, error, result] = await t(
      this.validateAndCreate(data, ownerId)
    );
    if (!ok) {
      log?.error(error, 'Lead creation failed');
      throw error;
    }
    await this.dispatcher?.dispatch('lead.created', {
      leadId: result.id,
      ownerId
    });
    return result;
  }
}
```

### JSON Field Handling with fixInnerSnakeCase

For Kysely queries returning JSON fields, use `fixInnerSnakeCase` to convert inner snake_case fields to camelCase:

```typescript
const messages = await this.db
  .selectFrom('hermes.Messages')
  .select((eb) => [
    jsonArrayFrom(
      eb
        .selectFrom('hermes.MessageContents')
        .selectAll()
        .whereRef('messageId', '=', 'hermes.Messages.id')
    ).as('contents')
  ])
  .execute();

// Fix inner JSON snake_case fields, otherwise the typings will show up as
// camelCase but will fail at runtime due to fields being in snake_case
this.db.fixInnerSnakeCase(messages, 'contents');
```

**Required for:**

- `jsonArrayFrom()`, `jsonObjectFrom()`
- JSON aggregation functions (`json_agg`, `json_build_object`)
- Any nested JSON that have camelCase types but snake_case in the database

### Route Pattern

```typescript
app.post(
  '/leads',
  {
    onRequest: app.authorize,
    schema: {
      tags: ['Leads'],
      operationId: 'createLead',
      body: CreateLeadSchema,
      response: { '201': LeadSchema, '400': ErrorSchema }
    }
  },
  async function (req) {
    return await this.crmServices.leads.createLead(
      req.body,
      req.session.user.id,
      req.log
    );
  }
);
```

---

## Frontend Architecture Patterns

### Feature-Sliced Design

```
src/
├── app/        # App initialization
├── entities/   # Business entities
├── features/   # User interactions
├── widgets/    # Composite UI blocks
├── shared/     # Shared utilities
└── routes/     # Page components
```

### Repository Pattern

```typescript
export const productsRepository = {
  list: (params) =>
    productsHttpClient.get<PaginatedResponse<Product>>('/products', {
      params
    }),
  getById: (id) => productsHttpClient.get<Product>(`/products/${id}`),
  create: (data) =>
    productsHttpClient.post<Product>('/products', data)
};
```

### React Query Integration

```typescript
export function useProductsList(params: ProductListParams) {
  return useQuery({
    queryKey: ['products', 'list', params],
    queryFn: () => productsRepository.list(params),
    staleTime: 5 * 60 * 1000
  });
}
```

---

## Authentication & Authorization

### Session-Based Auth

```typescript
app.register(fastifySession, {
  secret: opts.sessionSecret,
  cookie: {
    secure: true,
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000
  },
  store: new RStore({ client: redis })
});
```

### Authorization Flow

1. Check session user
2. Check internal service header
3. Check Bearer token
4. Throw unauthorized

---

## Environment Management

```typescript
const EnvSchema = Type.Object({
  CLICKMAX_ENV: Type.Union([
    Type.Literal('development'),
    Type.Literal('staging'),
    Type.Literal('production'),
    Type.Literal('prerelease'),
    Type.Literal('test')
  ]),
  CLICKMAX_DB_URL: Type.String({ format: 'uri' }),
  REDIS_URL: Type.String({ format: 'uri' }),
  SESSION_SECRET: Type.String({ minLength: 32 })
});

export const Env = loadAndValidateEnv(EnvSchema);
```

---

## Queue & Event Architecture

### Queue Pattern (BullMQ)

```typescript
await app.queues.email.add('send', {
  to: 'user@example.com',
  subject: 'Welcome!',
  template: 'welcome',
  data: { name: 'John' }
});
```

### Event Dispatcher

```typescript
const dispatcher = new Dispatcher({
  db: app.eventsDb,
  service: 'crm',
  events: {
    'lead.created': LeadCreatedSchema,
    'lead.updated': LeadUpdatedSchema
  }
});

await dispatcher.dispatch('lead.created', { leadId, ownerId });
```

---

## API & SDK Generation

### OpenAPI Generation

APIs auto-generate `openapi.yaml` in development mode. SDKs are generated from OpenAPI specs using Orval.

**Update OpenAPI:**

```bash
CMM_OPENAPI_STOP_SERVER=1 pnpm -F @clickmax/crm dev
```

### Tracing Frontend to Backend

When working with Orval-generated queries, you can trace from frontend calls to their backend implementation by searching for the `operationId`:

**Process:**

1. Find the repository method or hook name (e.g., `getOfferCheckout`, `useGetAllPurchasesDelivered`)
2. Search for `operationId: 'methodName'` in the backend
3. This leads directly to the backend route implementation

**Examples:**

- Frontend: `paymentsRepository.getOfferCheckout()` → Search: `operationId: 'getOfferCheckout'`
- Frontend: `temisRepository.useGetAllPurchasesDelivered()` → Search: `operationId: 'getAllPurchasesDelivered'`

This allows quick navigation from frontend API calls to their corresponding backend route handlers.

---

## Testing Architecture

### Principles

- No mocks - use real implementations
- Integration over unit tests
- Database isolation via transactions
- Deterministic test data

### Test Pattern

```typescript
describe('LeadsService', () => {
  it('should create lead', async () => {
    const user = await testEnv.db
      .insertInto('api.users')
      .values(mockUser())
      .returningAll()
      .executeTakeFirstOrThrow();

    const lead = await testEnv.services.leads.createLead(
      { email: 'test@example.com', name: 'Test' },
      user.id,
      null
    );

    expect(lead.email).toBe('test@example.com');
  });
});
```

---

## Development Workflow

### Setup

```bash
pnpm install
pnpm denv pull
pnpm dep-up
pnpm -r db-deploy
pnpm build
pnpm dev
```

### Daily Commands

```bash
pnpm -F @clickmax/crm dev          # Run service
pnpm -F @clickmax/crm test-dev     # Run tests
pnpm lint-fix                      # Fix linting
pnpm test-types                    # Type check
```

### Git Workflow

- Branch: `<github-username>/<description>`
- PR title: `<description> <LINEAR-ID>`

---

## Code Style & Conventions

### Error Handling

```typescript
// ✅ Use try library
const [ok, error, result] = await t(operation());
if (!ok) {
  log?.error(error, 'Operation failed');
  throw error;
}

// ❌ Don't use try-catch
```

### Functions

```typescript
// ✅ Function declarations
function processData(data: Data) {}

// ❌ Arrow functions (except callbacks)
const processData = (data: Data) => {};
```

### Logging

```typescript
// ✅ Pass logger as parameter
async function process(data: Data, log: FastifyBaseLogger | null) {
  log?.info({ data }, 'Processing');
}

// ❌ Don't store in constructor
```

### Naming Conventions

- Files: `kebab-case.ts`
- Classes: `PascalCase`
- Functions: `camelCase`
- Constants: `UPPER_SNAKE_CASE`
- Database: `snake_case`

---

## Common Implementation Patterns

### Pagination

```typescript
export const PaginationInputSchema = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(
    Type.Integer({ minimum: 1, maximum: 100, default: 20 })
  )
});

export function PaginateOutputSchema<T>(itemSchema: T) {
  return Type.Object({
    items: Type.Array(itemSchema),
    pagination: Type.Object({
      page: Type.Integer(),
      limit: Type.Integer(),
      total: Type.Integer(),
      totalPages: Type.Integer()
    })
  });
}
```

### Soft Delete

```typescript
async function deleteLead(leadId: string, ownerId: string) {
  const result = await this.db
    .updateTable('crm.leads')
    .set('deletedAt', new Date())
    .where('id', '=', leadId)
    .where('ownerId', '=', ownerId)
    .where('deletedAt', 'is', null)
    .executeTakeFirst();

  if (!result.numUpdatedRows) {
    throw new NotFoundError('Lead not found');
  }
}
```

### Search

```typescript
async function searchLeads(query: string, ownerId: string) {
  return await this.db
    .selectFrom('crm.leads')
    .where('ownerId', '=', ownerId)
    .where('deletedAt', 'is', null)
    .where((eb) =>
      eb.or([
        eb('name', 'ilike', `%${query}%`),
        eb('email', 'ilike', `%${query}%`),
        eb('phone', 'ilike', `%${query}%`)
      ])
    )
    .selectAll()
    .limit(50)
    .execute();
}
```

### Query Execution Pattern

For database operations that don't require returning data (like insert, update, delete), use `.execute()` instead of `.executeTakeFirst()` or `.executeTakeFirstOrThrow()` to avoid unnecessary data retrieval:

```typescript
// ✅ For operations without return values
await this.db
  .updateTable('FlowInstances')
  .set('status', 'finished')
  .where('id', 'in', finishedInstanceIds)
  .execute();

// ❌ Avoid when return value is not needed
await this.db
  .updateTable('FlowInstances')
  .set('status', 'finished')
  .where('id', 'in', finishedInstanceIds)
  .executeTakeFirstOrThrow();
```

On code reviews, ensure this best practice is followed to optimize performance and reduce unnecessary data transfer.

---

## Service Implementation Reference

For complete service implementation examples, see:

- `servers/crm/src/leads/services.ts` - Lead management with transactions
- `servers/products/src/products/services.ts` - Product catalog operations
- `servers/hermes-api/src/messages/services.ts` - Messaging service patterns

Key patterns to follow:

1. Use `t()` for error handling
2. Pass logger as parameter
3. Validate input early
4. Use transactions for multi-step operations
5. Dispatch events after successful operations
6. Stream data for large exports

---

## Conclusion

This guide provides the essential knowledge for working with the Clickmax monorepo. Key principles:

1. **Type safety is paramount** - Compile-time checking across the stack
2. **Domain separation is clear** - Each domain has its own boundaries
3. **Patterns are consistent** - Same patterns across all services
4. **Testing is integration-focused** - Real implementations over mocks
5. **Developer experience is prioritized** - Type safety and clear patterns

For detailed implementation examples and advanced patterns, refer to the ARCHITECTURE.md document.
