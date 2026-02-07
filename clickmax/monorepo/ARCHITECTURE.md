<h1>Clickmax Monorepo Architecture</h1>

The Clickmax monorepo is 100% built on a type-safety oriented architecture. Every type must be defined only once, and even when used across network boundaries (like using a backend type in the frontend), it must be done in a way where the type is written only once and shared between services. This applies to services, endpoints, and business rules as well. The entire Clickmax codebase is written in a single language to uniquely leverage this characteristic: TypeScript.

- [The Type Safety Principle](#the-type-safety-principle)
- [Domains](#domains)
- [Prisma × Kysely × TypeBox × Orval: The Type Safety Stack](#prisma--kysely--typebox--orval-the-type-safety-stack)
  - [The Flow](#the-flow)
  - [Prisma Configuration](#prisma-configuration)
  - [JSON Field Handling in Kysely](#json-field-handling-in-kysely)
  - [Legacy Migration Note](#legacy-migration-note)
  - [TypeBox Schema Mirroring](#typebox-schema-mirroring)
  - [Base Schema Helpers](#base-schema-helpers)
    - [Core Type Helpers](#core-type-helpers)
    - [Validation Schemas](#validation-schemas)
    - [Utility Helpers](#utility-helpers)
  - [Schema Validation Rules](#schema-validation-rules)
  - [API Architecture](#api-architecture)
  - [Module Structure](#module-structure)
  - [OpenAPI Generation](#openapi-generation)
  - [SDK Generation](#sdk-generation)
  - [SDK Usage](#sdk-usage)
- [Script Structure](#script-structure)
- [Frontend Architecture - web/user](#frontend-architecture---webuser)
  - [Folder Structure](#folder-structure)
  - [HTTP Requests](#http-requests)
  - [Components](#components)
  - [Routes](#routes)
- [Design System](#design-system)
  - [Design UI Structure](#design-ui-structure)
  - [UI Config Structure](#ui-config-structure)
  - [UI Preset Structure](#ui-preset-structure)
- [Frontend Architecture - web/admin, delivery, editor, flows, funnels, payments](#frontend-architecture---webadmin-delivery-editor-flows-funnels-payments)
  - [Overview](#overview)
  - [HTTP Requests](#http-requests-1)
  - [Components](#components-1)
  - [Routes](#routes-1)
  - [Summary](#summary)
- [Validating Changes](#validating-changes)
- [Unit Tests](#unit-tests)
- [Code Style Guide](#code-style-guide)
  - [Error Handling](#error-handling)
  - [Function Declarations](#function-declarations)
  - [Avoid Inline Constants](#avoid-inline-constants)
  - [Code Comments](#code-comments)
  - [Logging](#logging)
  - [Example Code Style](#example-code-style)
- [Advanced Implementation Patterns](#advanced-implementation-patterns)
  - [Complete Service Implementation](#complete-service-implementation)
  - [Bulk Operations Pattern](#bulk-operations-pattern)
  - [File Upload Pattern](#file-upload-pattern)
  - [Complex Query Patterns](#complex-query-patterns)
  - [Event-Driven Patterns](#event-driven-patterns)
  - [Testing Patterns](#testing-patterns)
  - [Performance Optimization Patterns](#performance-optimization-patterns)

## The Type Safety Principle

The core philosophy of this architecture is to make TypeScript work for us, not against us. We leverage the TypeScript compiler as our primary tool for ensuring correctness across the entire stack. This means:

1. **Single Source of Truth**: Each type, schema, or interface is defined exactly once
2. **Compile-Time Guarantees**: If the TypeScript compiler doesn't complain, we can be confident the types are correct from database to frontend
3. **Automated Type Propagation**: Changes in database schemas automatically cascade through the entire type system
4. **Zero Runtime Type Errors**: By validating at compile time and API boundaries, we eliminate type-related runtime errors

## Domains

The Clickmax monorepo is an all-in-one service for marketing users, affiliates, and advertisers. It is divided into several domains, each responsible for a specific part of the digital marketing ecosystem. Whether creating a checkout, building a sales page, managing leads, handling sales, automating post-sale messaging, or managing affiliates, everything is done within Clickmax.

Clickmax is defined by several domains. You can find their definitions in various locations:

- **Backend Services**: `servers/<domain>` (e.g., `servers/hermes-api`, `servers/hermes-worker`)
- **Database Models**: `models/prisma/models/<domain>` and `models/src/<domain>`
- **Events**: `events/<domain>` for domain-specific event definitions
- **Frontend Applications**: `web/<app>` (e.g., `web/editor` for the Editor domain)

Whenever a folder is divided into code subgroups, you'll find domain names such as:

- **api**: Core user authentication and platform services
- **crm**: Customer relationship management
- **hermes**: Messaging services (WhatsApp, Telegram, Email)
- **products**: Product catalog and offers
- **payments**: Payment processing and transactions
- **affiliates**: Affiliate program management
- **editor**: Page and content builder
- **flows**: Workflow automation
- **funnels**: Sales funnel management
- **events**: Event tracking and analytics

## Prisma × Kysely × TypeBox × Orval: The Type Safety Stack

The core of the system—how everything connects—is built through Clickmax's model stack. This is how we bring database model typing all the way to the frontend, ensuring that Prisma schemas are reflected in frontend client typing.

### The Flow

Everything starts with schemas defined in `models/prisma/models/<domain>/*.prisma`. This is the system's core, where the purest modeling and architecture lives—the innermost part of the system: the PostgreSQL models. These models can reference across domains, where each domain lives in its own schema.

The models package was recently unified into a single package with a single database. You'll see fields like `ownerId` that reference models across domains (in this case, `ownerId` refers to the User table in the `api` domain). Use and leverage documentation in Prisma fields and models to understand how each model relates.

### Prisma Configuration

Prisma has limitations as an ORM, and we favor good old SQL. We use Kysely as a query builder in all backends. The `prisma-kysely` library generates typing for Kysely from Prisma models, allowing us to use all of Prisma's developer experience while only using a type-safe query builder at runtime without any Prisma runtime dependencies.

See the Prisma configuration and its generator in `models/prisma/schema.prisma`:

```prisma
datasource db {
  provider   = "postgresql"
  url        = env("CLICKMAX_DB_URL")
  schemas    = ["affiliates", "crm", "api", "editor", "events", "flows", "funnels", "hermes", "payments", "products"]
  extensions = [citext(schema: "public")]
}

generator kysely {
  camelCase       = true
  dbTypeName      = "ClickmaxDb"
  groupBySchema   = true
  output          = "../src/clickmax"
  previewFeatures = ["multiSchema", "postgresqlExtensions"]
  provider        = "prisma-kysely"
}
```

A datasource with multiple schemas (one for each domain) and a generator that produces the `ClickmaxDb` typing. This is used when instantiating Kysely to type a generic Kysely instance into one that knows and validates at compile time all tables and their respective fields using Prisma as the source of truth.

### JSON Field Handling in Kysely

When using `jsonArrayFrom`, `jsonObjectFrom`, or JSON aggregation functions, the inner JSON retains snake_case field names from the database. Use `fixInnerSnakeCase` to convert them to camelCase:

```typescript
const result = await db
  .selectFrom('messages')
  .select((eb) => [
    jsonArrayFrom(
      eb
        .selectFrom('contents')
        .selectAll()
        .whereRef('messageId', '=', 'messages.id')
    ).as('messageContents')
  ])
  .execute();

// Convert inner snake_case fields to camelCase
db.fixInnerSnakeCase(result, 'messageContents');
```

### Legacy Migration Note

Due to the legacy model migration (from separate packages and databases to a single package with models in different PostgreSQL schemas), you'll see some extra generators that generate to `../src/<domain>`. These generators exist only for backward compatibility.

**EXTREMELY IMPORTANT RULE**: All new code must be written using `ClickmaxDb` or some variation of its typing. Never write new code using a domain-specific generator like `ClickmaxHermesDb` or `ClickmaxProductsDb`. If `ClickmaxDb` is not available in your function's context, you must make it available instead of using a "deprecated" database.

Within `aliases/<domain>-models`, you'll find legacy packages that serve only to maintain backward compatibility. The ideal is for all new code to use `ClickmaxDb` or variations of its typing. This also applies to any type of import: it's mandatory to use `import {} from '@clickmax/models/crm'` and forbidden to use `import {} from '@clickmax/crm-models'`.

### TypeBox Schema Mirroring

Besides generating typing within `models/src/<models>/types.ts`, developers are also required to create a corresponding copy of the model in `models/src/<domains>/schema.ts`. Here's an example:

```prisma
// models/prisma/models/hermes/telegram.prisma

model TelegramBot {
  id String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid

  /// Telegram bot ID "numeric from Telegram"
  telegramTid BigInt @map("telegram_tid")
  /// Bot username on Telegram
  username    String @db.VarChar(255)
  /// Bot API Token on Telegram
  token       String @db.VarChar(64)

  /// Bot owner ID
  ownerId String @map("owner_id") @db.Uuid

  messages Messages[]
  leads    TelegramBotLead[]

  createdAt DateTime @default(now()) @map("created_at")

  @@unique([telegramTid, ownerId])
  @@schema("hermes")
}
```

Will have a corresponding XSchema model in `models/src/hermes/schema.ts`:

```ts
assertSchema<typeof TelegramBotSchema, Selectable<TelegramBot>>(true);
export const TelegramBotSchema = Type.Object({
  id: Uuid,
  telegramTid: NumericString,
  username: Type.String({ maxLength: 255 }),
  token: Type.String({ maxLength: 46, minLength: 44 }),
  ownerId: Uuid,
  createdAt: DateSchema
});
```

### Base Schema Helpers

Various helpers and common types are defined within `models/src/base/*.ts`. These ensure type consistency between Prisma and TypeBox, and provide reusable types across different schemas:

#### Core Type Helpers

- **`Uuid`**: Validates UUID v4 strings (36 characters)
- **`NumericString`**: Validates integers represented as strings (for external numeric IDs)
- **`DateSchema`**: Proper date-time string validation
- **`NanoIdSchema`**: Validates 16-character NanoId strings

#### Validation Schemas

- **`EmailSchema`**: Email validation with 5-255 character length
- **`TelephoneSchema`**: Phone number validation (digits only, max 20 characters)
- **`HttpsSchema`**: HTTPS-only URL validation
- **`HttpSchema`**: HTTP/HTTPS URL validation

#### Utility Helpers

- **`Nullable<T>`**: Makes a schema nullable (T | null) for optional database fields
- **`MakeEnum<E>`**: Creates enum schemas from const objects
- **`SObject<Properties>`**: Creates strict objects with no additional properties
- **`StringEnum`**: Creates string literal union types

### Schema Validation Rules

When creating TypeBox schemas to mirror Prisma models:

1. **Optional fields** in the database should use `Nullable()`, not `Type.Optional()`
2. **String lengths** must match database constraints exactly
3. **Enums** should be defined as const objects in `types.ts` and wrapped with `MakeEnum()` in `schema.ts`
4. **Always use `assertSchema`** before the schema definition to ensure compile-time type checking

The `assertSchema` helper follows the principle of making TypeScript work for us. It has no runtime purpose but at compile time ensures that the TypeBox schema and Prisma model are equivalent. If you change a field in Prisma, you must change it in TypeBox too, and vice versa. This ensures typing is always consistent between both worlds, and when it's not, the TypeScript compiler will complain.

### API Architecture

All public services are defined in `servers/<domain>`. Workers are suffixed with `-worker`, and domains with workers are suffixed with `-api` (e.g., `hermes-api` and `hermes-worker`). `servers/temis` has no worker, so it's just `temis`. All APIs are built with Fastify, so much of their startup code, authentication, schema validation, plugins, and databases are defined in `libs/*` (e.g., `libs/envs`, `libs/constants`, `libs/auth`).

The architecture of an API is simple and typically follows this schema (with subtle variations): within `./src` there's a `./routes.ts` and `./services.ts`. These are two Fastify plugins applied to the main plugin (defined in `./plugin.ts`), where routes.ts imports all routes from all subdomains of that respective server:

```ts
// Example from servers/crm/src/routes.ts
import { tp } from '@clickmax/api-utils';
import { LeadsRoutes } from './leads/routes.js';
import { ListsRoutes } from './lists/routes.js';
import { TagsRoutes } from './tags/routes.js';

export const routesPlugin = tp(async (app) => {
  await app
    .register(LeadsRoutes)
    .register(ListsRoutes)
    .register(TagsRoutes);
});
```

```ts
// Example from servers/crm/src/services.ts
declare module 'fastify' {
  interface FastifyInstance {
    crmServices: {
      leads: LeadsService;
      lists: ListsService;
      tags: TagsServices;
    };
  }
}

export const servicePlugin = tp(async (scope) => {
  scope.decorate(
    'crmServices',
    createServices(
      scope.crmDb,
      scope.apiDb
      // ... other dependencies
    )
  );
});

export function createServices(
  crmDb: CrmKyselyDb,
  apiDb: ApiKyselyDb
  // ... other parameters
): FastifyInstance['crmServices'] {
  const tagsServices = new TagsServices(crmDb, dispatcher);
  const leadsService = new LeadsService(crmDb, apiDb, tagsServices);

  return {
    leads: leadsService,
    lists: listsService,
    tags: tagsServices
  };
}
```

### Module Structure

Within each subdomain of an API, you'll find some variation of these three files (plus specific helpers and utilities):

1. **`service.ts`**: Exports an `XService` class responsible for all business logic of that subdomain, instantiated in the global `service.ts`

2. **`models.ts`**: Defines all DTOs and shared interfaces for that subdomain using TypeBox schemas following this format:

   ```ts
   // Type definition comes first
   export type GetValidatedEmailsMetricsFilter = Static<
     typeof GetValidatedEmailsMetricsFilter
   >;
   // Schema definition follows
   export const GetValidatedEmailsMetricsFilter = Type.Optional(
     Type.Object({
       startDate: Type.Optional(DateSchema),
       endDate: Type.Optional(DateSchema)
     })
   );
   ```

3. **`routes.ts`**: The unifier that reuses services and models to ensure extremely strong API contracts following type safety concepts and Fastify schema validation:
   ```ts
   export const AnalyticsRoutes = tp(async (scope) => {
     scope.get(
       '/crm/analytics/get-utm-metrics-by-owner',
       {
         onRequest: scope.authorize,
         schema: {
           tags: ['Analytics'],
           operationId: 'getUtmMetricsByOwner',
           response: {
             '2xx': UtmOutputSchema
           }
         }
       },
       async function (req) {
         return await this.crmServices.analytics.getUtmMetrics(
           req.session.user.id
         );
       }
     );
   });
   ```

Note how the route handler contains no business logic except calling the service. The magic happens in the configuration object: `onRequest` ensures authentication, and `schema` defines rigid typing with tags, `operationId`, and I/O typing (`body`, `response`, `params`, `querystring`). Since we use TypeBox (a JSON schema builder) throughout the project, Fastify can validate input and output schemas, ensuring APIs always return what's defined in the schema.

### OpenAPI Generation

Every API registers an `openApiPlugin` (from `@clickmax/api-utils`) before any routes or services. This plugin uses `@fastify/swagger` to read all subsequently registered routes and generate an `openapi.yaml` in the server's root. Through this integration, we achieve extremely rich and accurate API documentation, where each route is documented with parameters, return types, and usage examples. The typing comes, in some cases, directly from the database architectural layer (`@clickmax/models`), following the project's main philosophy of defining typing only once.

### SDK Generation

Each domain has its respective SDK located in `sdk/<domain>`. Each SDK works by reading an `openapi.yaml` and generating a type-safe client for that domain. The openapi.yaml is a symbolic link to the openapi.yaml generated by the Fastify plugin. At build time, this openapi.yaml is read by Orval + `@clickmax/base-sdk` and generates TypeScript code in `sdk/<domain>/generated`, which is then transpiled to `sdk/<domain>/dist`.

**TIP**: To update a domain's openapi.yaml, you need to start the service in development mode. Run the respective domain's `dev` script so it can start and update the openapi.yaml. You can stop the service with CTRL+C once the openapi.yaml is updated.

This way, we have a real-time updated SDK where every API change, or even a Prisma model change, cascades to the type-safe client of each API. If a client's type checker (whether frontend or another backend) doesn't complain, we can guarantee that we're working with the correct data format all the way to the database.

### SDK Usage

Frontends use respective SDKs to make API calls, ensuring data types are always consistent between frontend, backend, and database:

```ts
// web/user/src/repository/affiliates-repository.ts
import { affiliatesHttpClient } from '@/shared/api/http-client';
import { createAffiliatesApi } from '@clickmax/affiliates-sdk';

export const affiliatesRepository = createAffiliatesApi(
  affiliatesHttpClient
);
```

The `operationId` defined in routes.ts becomes the SDK method name, like `affiliatesRepository.getAffiliateById` or `affiliatesRepository.createAffiliate`.

## Script Structure

The monorepo follows a simple pipeline with standardized script names for each package:

- **`pnpm build`**: Compiles and transpiles all package code (except tests)
- **`pnpm dev`**: Runs the worker, frontend, or backend in development mode with hot reload
- **`CMM_OPENAPI_STOP_SERVER=1 pnpm dev`**: Quick helper to start the service, generate openapi.yaml, and stop immediately (useful for AIs updating openapi.yaml)
- **`pnpm test-dev`**: Runs unit tests with a separate `clickmax_v2_test` database, resetting and migrating before each test
- **`pnpm test-types`**: Runs TypeScript type checker
- **`pnpm test`**: Runs unit tests (expects empty database with migrations - mainly for CI)

Commands can be run from the monorepo root using the `-F` flag:

```bash
# These are equivalent:
cd servers/temis && pnpm dev
pnpm -F @clickmax/temis dev
```

Using Turborepo, running `pnpm dev` or `pnpm build` at the root executes scripts correctly across all packages in the proper order.

## Frontend Architecture - web/user

This folder contains the User Portal application. It's a Vite + React project using TanStack React Router for navigation and React Query for data caching.

### Folder Structure

```shell
web/user/
├── index.html             # HTML template
├── vite.config.ts         # Vite configuration
├── src/
│   ├── app/               # Entry point, styles, and route configuration
│   ├── routes/            # Page components using file-based routing
│   ├── components/        # UI atoms, molecules, and organisms
│   ├── services/          # API contracts and React Query hooks
│   ├── repository/        # Functions using HTTP clients
│   ├── store/             # Global state (modals, drawers, ducks)
│   ├── shared/            # Reusable libraries, API and UI helpers
│   ├── constants/         # Enums and static values
│   └── utils/             # Generic utilities
```

### HTTP Requests

All HTTP requests are made through Axios instances defined in `src/shared/api/http-client.ts`. Each instance is configured with environment variables:

```ts
export const platformHttpClient = axios.create({
  baseURL: `${import.meta.env.VITE_PLATFORM_API_BASE_URL}`,
  headers: {
    'Cache-Control': 'no-cache'
  }
});
```

Higher-level methods reside in the `repository` folder. These functions encapsulate HTTP clients and are used by hooks in `src/services`. These hooks use React Query with a global `queryClient` configured in `src/shared/api/query-client.ts` for caching and error handling.

### Components

UI elements are divided between `components` (atoms/molecules/organisms) and the `shared/ui` directory, which contains generic pieces.

### Routes

Pages are located in `src/routes` and are automatically discovered by the TanStack Router plugin. A simple route file looks like:

```tsx
export const Route = createFileRoute('/')({
  component: HomePage
});
```

`src/routes/__root.tsx` declares the root layout and injects the router context. The application is mounted by `src/app/entry.tsx`, which renders the router inside `<QueryClientProvider>` and `<NiceModal.Provider>`.

## Design System

Components that are part of the project structure are built in a separate module in the `design/ui` directory, containing components like `Input`, `Button`, `Label`, `Checkbox`, etc.

### Design UI Structure

```shell
design/ui/
├── index.html             # Demo HTML
├── vite.config.ts         # Vite configuration
├── tailwind.config.cjs    # Tailwind CSS configuration
├── src/
│   ├── <component>/
│       ├── index.tsx      # Component exports
│       ├── tests/         # Component tests
```

### UI Config Structure

```shell
design/ui-config/
├── lib/                   # Functions and variables used in Frontend
```

### UI Preset Structure

```shell
design/ui-preset/
├── lib/
├── ├── components/        # Tailwind CSS classes for each UI component
├── ├── helpers/           # Design System helpers
├── ├── theme/             # Default Tailwind CSS styles
├── index.ts               # Plugin creation for use in other projects
```

## Frontend Architecture - web/admin, delivery, editor, flows, funnels, payments

Each directory within `web/` represents a separate frontend application. All follow the [Feature-Sliced Design](https://feature-sliced.design/) methodology with similar folder layouts and request patterns.

### Overview

```shell
web/<app>/
  ├── index.html or next.config.mjs
  ├── src/
  │   ├── app/        # Application core (routes, providers, styles)
  │   ├── entities/   # Business entities with CRUD operations
  │   ├── features/   # Interactive logic manipulating entities
  │   ├── widgets/    # UI blocks composed from entities & features
  │   ├── routes/ or pages/ # Route definitions and page components
  │   └── shared/     # Generic components, utilities, and libraries
```

- **Slices** (`entities`, `features`, `widgets`) group code by business meaning
- **Segments** within each slice organize code by technical function (`api`, `model`, `lib`, `ui`)
- The `app` layer contains project configuration without slices
- The `shared` layer stores generic utilities not coupled to business rules

### HTTP Requests

HTTP requests are made via Axios instances defined in `shared/api/http-client.ts`. Each instance points to a backend service using environment variables like `VITE_PLATFORM_API_BASE_URL` or `VITE_CRM_BASE_URL`.

Repositories (e.g., `crm-repository.ts`) encapsulate these clients and expose high-level methods. Data fetching and mutations are managed with React Query, configured by `shared/api/query-client.ts`.

### Components

- **UI Components** reside in the `ui` segment of a slice and contain only presentation logic
- **Models** manage local state and business rules in the `model` segment
- **APIs** reside in the `api` segment and call repository methods
- **Widgets** combine entities and features into self-contained blocks

### Routes

Routes are defined within the `routes` directory (or `pages` for Next.js). Most use TanStack React Router with route objects. The `payments` app uses Next.js file-based routing. These routes render page components that compose widgets, features, and entities.

### Summary

All frontend projects share the same principles:

1. **Feature-Sliced Structure** for consistent organization
2. **Axios + React Query** for data fetching and caching
3. **Environment-based HTTP clients** in `shared/api/http-client.ts`
4. **Routes** built with TanStack React Router or Next.js

## Validating Changes

To validate changes, start by running the project's lint at the root with `pnpm lint-fix` and `pnpm lint-knip` to format code and identify simple style and lint issues. Then run the monorepo build with `pnpm build` or just the specific package build. This ensures all code compiles correctly without syntax errors or typing issues. After that, run `pnpm test-dev` (or `pnpm test` if test-dev doesn't exist) for packages with tests to ensure tests pass and changes haven't broken anything.

## Unit Tests

Always write unit tests and **never use mocks**. Tests should use real databases with test data, cleaning state between tests. The testing approach emphasizes integration over isolation, ensuring tests reflect real-world usage.

## Code Style Guide

### Error Handling

- **Always use `t()` from `try` library** instead of try-catch blocks
- Pattern: `const [ok, error, result] = await t(promise)`
- For sync operations: `const [ok, error, result] = t(() => syncOperation)`
- This provides consistent error handling and maintains type safety

### Function Declarations

- **Always prefer `function` declarations** over arrow functions (`() =>`)
- Arrow functions should only be used for inline callbacks or when lexical `this` binding is needed
- Function declarations are hoisted and provide clearer stack traces

### Avoid Inline Constants

- **Always avoid inline constants** in function parameters
- Prefer environment variables from `Env.SOMETHING` directly or `config: Env` in service constructors
- Frontend uses `import.meta.env.VITE_SOMETHING`
- This ensures constants are defined in a single place and easily managed

### Code Comments

- **Always comment non-intuitive behavior** in code
- Explain the "why" behind complex logic, not just the "what"
- Use comments to clarify business logic, algorithms, or unusual patterns
- Document any workarounds or temporary solutions

### Logging

- **Always use `FastifyBaseLogger | null`** as parameter type to ensure log is always passed (when logging is required)
- **Always pass `log` to each method** instead of storing it in constructor (when logging is required)
- This ensures `req.log` (with request-specific context) is used instead of `app.log`
- Pattern: `methodName(param1: string, log: FastifyBaseLogger | null)`
- Check log existence before using: `log?.error(error, 'Context message')`

### Example Code Style

```typescript
// ✅ Good - uses t(), function declaration, comments, and proper logging
async function processUserData(
  userId: string,
  log: FastifyBaseLogger | null
) {
  // Fetch user data with error handling using t()
  const [userOk, userError, userData] = await t(
    this.db.getUser(userId)
  );

  if (!userOk) {
    log?.error(userError, 'Failed to fetch user data');
    return null;
  }

  // Complex business logic requires explanation
  // We need to validate user status before processing payments
  // because inactive users should not have payment operations
  if (userData.status !== 'active') {
    log?.warn(
      { userId },
      'Skipping payment processing for inactive user'
    );
    return null;
  }

  return userData;
}

// ❌ Bad - uses try-catch, arrow function, no comments, no logging
const processUserData = async (userId: string) => {
  try {
    const userData = await this.db.getUser(userId);
    if (userData.status !== 'active') {
      return null;
    }
    return userData;
  } catch (error) {
    return null;
  }
};
```

## Advanced Implementation Patterns

### Complete Service Implementation

Here's a comprehensive example of a service implementation following all best practices:

```typescript
// servers/crm/src/leads/services.ts
import { Kysely } from 'kysely';
import { t } from 'try';
import type { FastifyBaseLogger } from 'fastify';
import type { ClickmaxDb } from '@clickmax/models/clickmax';
import type { CrmDispatcher } from '../events/plugin.js';

export class LeadsService {
  constructor(
    private db: Kysely<ClickmaxDb>,
    private dispatcher: CrmDispatcher | null
  ) {}

  async createLead(
    data: CreateLeadData,
    ownerId: string,
    log: FastifyBaseLogger | null
  ) {
    // Validate email uniqueness
    const [existsOk, existsError, existing] = await t(
      this.db
        .selectFrom('crm.leads')
        .where('email', '=', data.email)
        .where('ownerId', '=', ownerId)
        .where('deletedAt', 'is', null)
        .select('id')
        .executeTakeFirst()
    );

    if (!existsOk) {
      log?.error(existsError, 'Failed to check existing lead');
      throw new Error('Failed to check existing lead');
    }

    if (existing) {
      throw new ConflictError('Lead with this email already exists');
    }

    // Create lead with transaction
    const [createOk, createError, lead] = await t(
      this.db.transaction().execute(async (trx) => {
        const lead = await trx
          .insertInto('crm.leads')
          .values({
            id: generateId(),
            ...data,
            ownerId,
            createdAt: new Date()
          })
          .returningAll()
          .executeTakeFirstOrThrow();

        // Apply tags if provided
        if (data.tagIds?.length) {
          await trx
            .insertInto('crm.appliedTags')
            .values(
              data.tagIds.map((tagId) => ({
                id: generateId(),
                leadId: lead.id,
                tagId,
                appliedAt: new Date()
              }))
            )
            .execute();
        }

        return lead;
      })
    );

    if (!createOk) {
      log?.error(createError, 'Failed to create lead');
      throw new Error('Failed to create lead');
    }

    // Dispatch event
    await this.dispatcher?.dispatch('lead.created', {
      leadId: lead.id,
      ownerId,
      source: data.source || 'manual'
    });

    log?.info({ leadId: lead.id }, 'Lead created successfully');

    return lead;
  }

  async getLeadWithDetails(leadId: string, ownerId: string) {
    const lead = await this.db
      .selectFrom('crm.leads as l')
      .where('l.id', '=', leadId)
      .where('l.ownerId', '=', ownerId)
      .where('l.deletedAt', 'is', null)
      .leftJoin('api.users as u', 'u.id', 'l.ownerId')
      .select([
        'l.id',
        'l.email',
        'l.name',
        'l.phone',
        'l.status',
        'l.createdAt',
        'l.updatedAt',
        'u.name as ownerName',
        // Aggregate tags as JSON
        (eb) =>
          eb
            .selectFrom('crm.appliedTags as at2')
            .leftJoin('crm.tags as t2', 't2.id', 'at2.tagId')
            .select(
              eb.fn
                .agg('json_agg', [
                  eb.fn('json_build_object', [
                    eb.val('id'),
                    't2.id',
                    eb.val('name'),
                    't2.name',
                    eb.val('color'),
                    't2.color'
                  ])
                ])
                .as('tags')
            )
            .whereRef('at2.leadId', '=', 'l.id')
            .as('tags')
      ])
      .groupBy(['l.id', 'u.name'])
      .executeTakeFirst();

    if (!lead) {
      throw new NotFoundError('Lead not found');
    }

    return {
      ...lead,
      tags: lead.tags || []
    };
  }

  async exportLeadsToCsv(
    filters: LeadFilters,
    ownerId: string,
    log: FastifyBaseLogger | null
  ): AsyncGenerator<string> {
    // CSV header
    yield 'ID,Email,Name,Phone,Status,Tags,Created At\n';

    // Stream leads in batches
    let offset = 0;
    const limit = 1000;

    while (true) {
      const leads = await this.db
        .selectFrom('crm.leads as l')
        .where('l.ownerId', '=', ownerId)
        .where('l.deletedAt', 'is', null)
        .where((eb) => {
          if (filters.status) {
            return eb('l.status', '=', filters.status);
          }
          if (filters.tagIds?.length) {
            return eb(
              'l.id',
              'in',
              eb
                .selectFrom('crm.appliedTags')
                .where('tagId', 'in', filters.tagIds)
                .select('leadId')
            );
          }
          return eb;
        })
        .leftJoin(
          (eb) =>
            eb
              .selectFrom('crm.appliedTags as at')
              .leftJoin('crm.tags as t', 't.id', 'at.tagId')
              .select([
                'at.leadId',
                eb.fn
                  .agg('string_agg', ['t.name', eb.val(',')])
                  .as('tagNames')
              ])
              .groupBy('at.leadId')
              .as('tags'),
          'tags.leadId',
          'l.id'
        )
        .select([
          'l.id',
          'l.email',
          'l.name',
          'l.phone',
          'l.status',
          'l.createdAt',
          'tags.tagNames'
        ])
        .orderBy('l.createdAt', 'desc')
        .offset(offset)
        .limit(limit)
        .execute();

      if (leads.length === 0) break;

      // Convert to CSV rows
      for (const lead of leads) {
        const row = [
          lead.id,
          lead.email,
          lead.name || '',
          lead.phone || '',
          lead.status,
          lead.tagNames || '',
          lead.createdAt.toISOString()
        ]
          .map(escapeCSV)
          .join(',');

        yield row + '\n';
      }

      offset += limit;
      log?.info(
        { offset, exported: leads.length },
        'Exporting leads batch'
      );
    }
  }
}

function escapeCSV(value: string): string {
  if (
    value.includes(',') ||
    value.includes('"') ||
    value.includes('\n')
  ) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}
```

### Bulk Operations Pattern

```typescript
async function bulkCreateLeads(
  leads: CreateLeadData[],
  ownerId: string,
  log: FastifyBaseLogger | null
) {
  const values = leads.map((lead) => ({
    ...lead,
    id: generateId(),
    ownerId,
    createdAt: new Date()
  }));

  const inserted = await this.db
    .insertInto('crm.leads')
    .values(values)
    .onConflict((oc) =>
      oc.column('email').doUpdateSet({
        name: (eb) => eb.ref('excluded.name'),
        updatedAt: new Date()
      })
    )
    .returning(['id', 'email'])
    .execute();

  log?.info({ count: inserted.length }, 'Bulk created/updated leads');

  return inserted;
}
```

### File Upload Pattern

```typescript
app.post(
  '/upload',
  {
    onRequest: app.authorize,
    schema: {
      consumes: ['multipart/form-data'],
      response: {
        '200': Type.Object({
          url: Type.String(),
          key: Type.String()
        })
      }
    }
  },
  async function (req) {
    const data = await req.file();

    if (!data) {
      throw this.httpErrors.badRequest('No file uploaded');
    }

    // Validate file
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(data.mimetype)) {
      throw this.httpErrors.badRequest('Invalid file type');
    }

    // Upload to S3
    const key = `uploads/${req.session.user.id}/${generateId()}-${
      data.filename
    }`;
    const url = await this.s3.upload(key, data.file);

    return { url, key };
  }
);
```

### Complex Query Patterns

```typescript
// Multi-table aggregation
async function getDashboardStats(ownerId: string) {
  const stats = await this.db
    .selectFrom('crm.leads as l')
    .where('l.ownerId', '=', ownerId)
    .where('l.deletedAt', 'is', null)
    .select([
      // Total leads
      (eb) => eb.fn.count('l.id').as('totalLeads'),

      // Leads by status
      (eb) =>
        eb.fn
          .countAll()
          .filterWhere('l.status', '=', 'new')
          .as('newLeads'),

      // Leads with tags
      (eb) =>
        eb
          .selectFrom('crm.appliedTags')
          .whereRef('leadId', '=', 'l.id')
          .select(eb.fn.count('id').as('count'))
          .as('taggedLeads'),

      // Recent activity
      (eb) => eb.fn.max('l.updatedAt').as('lastActivity')
    ])
    .executeTakeFirstOrThrow();

  return stats;
}

// Recursive CTE for hierarchical data
async function getCategoryTree(rootId: string) {
  return await this.db
    .withRecursive('category_tree', (qb) =>
      qb
        .selectFrom('products.categories')
        .where('id', '=', rootId)
        .select(['id', 'name', 'parentId', db.val(0).as('level')])
        .unionAll(
          qb
            .selectFrom('products.categories as c')
            .innerJoin('category_tree as ct', 'c.parentId', 'ct.id')
            .select([
              'c.id',
              'c.name',
              'c.parentId',
              db.raw('ct.level + 1').as('level')
            ])
        )
    )
    .selectFrom('category_tree')
    .orderBy('level')
    .orderBy('name')
    .execute();
}
```

### Event-Driven Patterns

```typescript
// Event handler implementation
export class LeadEventHandler {
  constructor(
    private db: Kysely<ClickmaxDb>,
    private queues: FastifyQueues
  ) {}

  async handleLeadCreated(data: LeadCreatedEvent) {
    // Send welcome email
    await this.queues.email.add('send', {
      to: data.email,
      subject: 'Welcome!',
      template: 'lead-welcome',
      data: { name: data.name }
    });

    // Update statistics
    await this.db
      .updateTable('crm.leadStatistics')
      .set((eb) => ({
        totalLeads: eb('totalLeads', '+', 1),
        updatedAt: new Date()
      }))
      .where('ownerId', '=', data.ownerId)
      .execute();

    // Trigger automation workflows
    if (data.source === 'landing-page') {
      await this.queues.flows.add('trigger', {
        flowId: 'new-lead-nurture',
        leadId: data.leadId
      });
    }
  }
}
```

### Testing Patterns

```typescript
// Test setup with fixtures
export async function createTestFixtures(db: Kysely<ClickmaxDb>) {
  const user = await db
    .insertInto('api.users')
    .values({
      id: TEST_USER_ID,
      email: 'test@example.com',
      name: 'Test User'
    })
    .returningAll()
    .executeTakeFirstOrThrow();

  const tags = await db
    .insertInto('crm.tags')
    .values([
      { id: TEST_TAG_1_ID, name: 'Important', ownerId: user.id },
      { id: TEST_TAG_2_ID, name: 'VIP', ownerId: user.id }
    ])
    .returningAll()
    .execute();

  return { user, tags };
}

// Integration test example
describe('Lead Export', () => {
  it('should export leads with filters', async () => {
    const { user, tags } = await createTestFixtures(testEnv.db);

    // Create test leads
    await testEnv.services.leads.bulkCreateLeads(
      [
        {
          email: 'lead1@test.com',
          name: 'Lead 1',
          tagIds: [tags[0].id]
        },
        {
          email: 'lead2@test.com',
          name: 'Lead 2',
          tagIds: [tags[1].id]
        },
        { email: 'lead3@test.com', name: 'Lead 3', tagIds: [] }
      ],
      user.id,
      null
    );

    // Export with filter
    const csvGenerator = testEnv.services.leads.exportLeadsToCsv(
      { tagIds: [tags[0].id] },
      user.id,
      null
    );

    const rows = [];
    for await (const row of csvGenerator) {
      rows.push(row);
    }

    expect(rows).toHaveLength(2); // Header + 1 filtered lead
    expect(rows[1]).toContain('lead1@test.com');
    expect(rows[1]).toContain('Important');
  });
});
```

### Performance Optimization Patterns

```typescript
// Batch processing with cursor
async function processAllLeads(
  processor: (leads: Lead[]) => Promise<void>,
  batchSize = 1000
) {
  let lastId: string | null = null;

  while (true) {
    const query = this.db
      .selectFrom('crm.leads')
      .selectAll()
      .orderBy('id')
      .limit(batchSize);

    if (lastId) {
      query.where('id', '>', lastId);
    }

    const leads = await query.execute();

    if (leads.length === 0) break;

    await processor(leads);

    lastId = leads[leads.length - 1].id;
  }
}

// Connection pooling configuration
const db = new Kysely<ClickmaxDb>({
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: Env.CLICKMAX_DB_URL,
      max: 20, // Maximum connections
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000
    })
  })
});

// Query optimization with indexes
await db.schema
  .createIndex('idx_leads_owner_status')
  .on('crm.leads')
  .columns(['ownerId', 'status'])
  .where('deletedAt', 'is', null)
  .execute();
```

This architecture document serves as the definitive guide for the Clickmax monorepo. By following these patterns and principles, we maintain consistency, type safety, and developer productivity across the entire codebase.

The advanced patterns shown here demonstrate real-world implementation techniques used throughout the codebase. Always refer to actual service implementations for the most up-to-date patterns and practices.
