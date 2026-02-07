# Legacy to Domain-Driven Architecture Migration Guide

This document provides a comprehensive guide for migrating services from the legacy monolithic architecture (`@old/api`) to the new domain-driven, type-safe microservices architecture. Based on the analysis of already migrated services (Editor, CRM, Products, Hermes), this guide outlines the patterns, steps, and best practices for future migrations.

## Table of Contents

- [Overview](#overview)
- [Legacy Architecture Analysis](#legacy-architecture-analysis)
- [New Architecture Principles](#new-architecture-principles)
- [Migration Strategy](#migration-strategy)
- [Step-by-Step Migration Process](#step-by-step-migration-process)
- [Common Migration Patterns](#common-migration-patterns)
- [Code Examples](#code-examples)
- [Testing Migration](#testing-migration)
- [Checklist](#checklist)

## Overview

The migration transforms a JavaScript-based monolithic API into TypeScript-based domain services with:

- 100% type safety across network boundaries
- Domain-driven design with clear boundaries
- Multi-schema PostgreSQL architecture
- Event-driven communication
- Automated SDK generation

## Legacy Architecture Analysis

### Structure

```
old/api/
├── src/
│   ├── editor/          # Editor module
│   │   ├── models/      # Custom ORM models
│   │   ├── routes/      # Express/Fastify routes
│   │   └── services/    # Business logic
│   ├── auth/            # Authentication
│   ├── shared/          # Shared utilities
│   └── index.js         # Main entry point
```

### Key Characteristics

1. **Single Fastify Application**

   - All modules registered as plugins
   - Shared database connection
   - Single authentication system
   - Routes prefixed with `/api`

2. **Custom ORM Pattern**

   ```javascript
   class Page extends Model {
     static async create(data) {
       /* ... */
     }
     static async all(filters) {
       /* ... */
     }
     static async first(id) {
       /* ... */
     }

     async contents() {
       /* relation */
     }
   }
   ```

3. **JavaScript with Runtime Validation**

   - jsontypedef for request validation
   - No compile-time type safety
   - Manual error handling

4. **Database Architecture**

   - Single database, single schema
   - Table names without namespace
   - Manual UUID generation

5. **Authentication**
   - Session-based with Redis
   - Bearer token fallback
   - Cookie management

## New Architecture Principles

### 1. Domain Separation

Each domain becomes an independent service:

- `@clickmax/editor` → Editor service
- `@clickmax/crm` → CRM service
- `@clickmax/products` → Products service

### 2. Type Safety Flow

```
Prisma Schema → Kysely Types → TypeBox Schemas → OpenAPI → SDK → Frontend
```

### 3. Database Architecture

- Multi-schema PostgreSQL
- Each domain has its own schema
- Cross-domain queries supported

### 4. Plugin Architecture

Everything is a composable Fastify plugin with clear dependencies.

## Migration Strategy

### Phase 1: Analysis

1. Identify domain boundaries
2. Map database tables to schemas
3. Document cross-domain dependencies
4. List external integrations

### Phase 2: Database Migration

1. Create Prisma schema files
2. Define models with proper schema
3. Add standard columns (timestamps, soft delete)
4. Create migration scripts

### Phase 3: Service Implementation

1. Create service structure
2. Implement TypeBox schemas
3. Port business logic
4. Add event handling

### Phase 4: Testing & Validation

1. Write integration tests
2. Validate type safety
3. Test cross-domain communication
4. Performance testing

## Step-by-Step Migration Process

### 1. Create Domain Structure

```bash
# Create new domain service
mkdir -p servers/<domain>-api/src
cd servers/<domain>-api

# Initialize package.json
pnpm init

# Add dependencies
pnpm add @clickmax/api-utils @clickmax/auth @clickmax/base-models fastify
```

### 2. Create Prisma Schema

Create `models/prisma/models/<domain>/<domain>.prisma`:

```prisma
model YourModel {
  id String @id @default(dbgenerated("gen_random_uuid()")) @db.Uuid

  // Your fields here
  name String @db.VarChar(255)

  // Relations
  userId String @map("user_id") @db.Uuid

  // Standard timestamps
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @default(now()) @updatedAt @map("updated_at")
  deletedAt DateTime? @map("deleted_at")

  // Indexes
  @@index([userId], type: Hash)

  // Schema declaration
  @@schema("your_domain")
}
```

### 3. Generate Kysely Types

```bash
# From models directory
pnpm prisma:generate
```

### 4. Create TypeBox Schemas

Create `servers/<domain>-api/src/<feature>/models.ts`:

```typescript
import { Type } from '@sinclair/typebox';
import { DateSchema, Uuid, Nullable } from '@clickmax/base-models';

export const YourModelSchema = Type.Object({
  id: Uuid,
  name: Type.String({ minLength: 1, maxLength: 255 }),
  userId: Uuid,
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema)
});

export const CreateYourModelSchema = Type.Object({
  name: Type.String({ minLength: 1, maxLength: 255 })
});

// Ensure type safety
assertSchema<YourModel, Static<typeof YourModelSchema>>(true);
```

### 5. Implement Service

Create `servers/<domain>-api/src/<feature>/service.ts`:

```typescript
import type { Kysely } from 'kysely';
import type { YourDomainDb } from '@clickmax/<domain>-models';
import type { FastifyBaseLogger } from 'fastify';
import { t } from 'try';

export class YourService {
  constructor(
    private db: Kysely<YourDomainDb>,
    private dispatcher: YourDispatcher | null
  ) {}

  async create(
    data: CreateYourModelInput,
    ownerId: string,
    log: FastifyBaseLogger | null
  ) {
    const [ok, error, result] = await t(
      this.db
        .insertInto('your_domain.YourModel')
        .values({
          ...data,
          userId: ownerId
        })
        .returningAll()
        .executeTakeFirstOrThrow()
    );

    if (!ok) {
      log?.error(error, 'Failed to create model');
      throw error;
    }

    await this.dispatcher?.dispatch('your_model.created', {
      modelId: result.id,
      ownerId
    });

    return result;
  }

  async list(ownerId: string, pagination: PaginationInput) {
    const query = this.db
      .selectFrom('your_domain.YourModel')
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .selectAll();

    return await paginate(query, pagination);
  }

  async delete(id: string, ownerId: string) {
    const result = await this.db
      .updateTable('your_domain.YourModel')
      .set({ deletedAt: new Date() })
      .where('id', '=', id)
      .where('userId', '=', ownerId)
      .where('deletedAt', 'is', null)
      .executeTakeFirst();

    if (!result.numUpdatedRows) {
      throw new NotFoundError('Model not found');
    }

    return true;
  }
}
```

### 6. Create Routes

Create `servers/<domain>-api/src/<feature>/routes.ts`:

```typescript
import { tp } from '@clickmax/api-utils';
import { Type } from '@sinclair/typebox';

export const YourRoutes = tp(async (app) => {
  app.post(
    '/your-models',
    {
      onRequest: app.authorize,
      schema: {
        tags: ['YourModels'],
        operationId: 'createYourModel',
        body: CreateYourModelSchema,
        response: {
          '201': YourModelSchema,
          '400': ErrorSchema
        }
      }
    },
    async function (req) {
      return await this.yourServices.yourModel.create(
        req.body,
        req.session.user.id,
        req.log
      );
    }
  );

  app.get(
    '/your-models',
    {
      onRequest: app.authorize,
      schema: {
        tags: ['YourModels'],
        operationId: 'listYourModels',
        querystring: PaginationInputSchema,
        response: {
          '200': PaginateOutputSchema(YourModelSchema)
        }
      }
    },
    async function (req) {
      return await this.yourServices.yourModel.list(
        req.session.user.id,
        req.query
      );
    }
  );
});
```

### 7. Register Plugin

Create `servers/<domain>-api/src/plugin.ts`:

```typescript
import { tp } from '@clickmax/api-utils';
import { corsPlugin, openApiPlugin } from '@clickmax/api-utils';
import { authorizePlugin } from '@clickmax/auth';
import { yourDomainKyselyPlugin } from '@clickmax/<domain>-models';

export const yourDomainPlugin = tp(async (app) => {
  // OpenAPI
  await app.register(openApiPlugin, {
    CLICKMAX_ENV: Env.CLICKMAX_ENV,
    title: 'Your Domain'
  });

  // Core plugins
  await app.register(fastifySensible);
  await app.register(corsPlugin, Env);
  await app.register(fastifyCookie);

  // Database
  await app.register(yourDomainKyselyPlugin, Env);

  // Auth
  await app.register(authorizePlugin, Env);

  // Services
  await app.register(servicePlugin);

  // Routes
  await app.register(routesPlugin);

  // Health check
  await app.register(medicusPlugin, {
    checkers: {
      async yourDb(ctx) {
        await sql`SELECT 1`.execute(ctx.yourDb);
      }
    }
  });
});
```

### 8. Create Service Plugin

Create `servers/<domain>-api/src/services.ts`:

```typescript
declare module 'fastify' {
  interface FastifyInstance {
    yourServices: {
      yourModel: YourService;
    };
  }
}

export const servicePlugin = tp(async (app) => {
  app.decorate('yourServices', {
    yourModel: new YourService(app.yourDb!, app.dispatcher)
  });
});
```

## Common Migration Patterns

### 1. Custom Model Methods → Service Methods

**Legacy:**

```javascript
class Page extends Model {
  static async findByUser(userId) {
    return await this.query()
      .where('user_id', userId)
      .orderBy('created_at', 'desc');
  }
}
```

**New:**

```typescript
async listByUser(userId: string) {
  return await this.db
    .selectFrom('editor.Pages')
    .where('userId', '=', userId)
    .where('deletedAt', 'is', null)
    .orderBy('createdAt', 'desc')
    .selectAll()
    .execute()
}
```

### 2. Relations → Joins

**Legacy:**

```javascript
const page = await Page.first(id);
const content = await page.contents();
```

**New:**

```typescript
const pageWithContent = await this.db
  .selectFrom('editor.Pages')
  .innerJoin('editor.Contents', 'Pages.contentId', 'Contents.id')
  .where('Pages.id', '=', id)
  .select([
    'Pages.id',
    'Pages.name',
    sql<Contents>`row_to_json("Contents")`.as('content')
  ])
  .executeTakeFirst();
```

### 3. Transactions

**Legacy:**

```javascript
await db.transaction(async (trx) => {
  const content = await Content.create(data, trx);
  const page = await Page.create({ contentId: content.id }, trx);
  return page;
});
```

**New:**

```typescript
await this.db.transaction().execute(async (trx) => {
  const content = await trx
    .insertInto('editor.Contents')
    .values(data)
    .returningAll()
    .executeTakeFirstOrThrow();

  const page = await trx
    .insertInto('editor.Pages')
    .values({ contentId: content.id })
    .returningAll()
    .executeTakeFirstOrThrow();

  return page;
});
```

### 4. Error Handling

**Legacy:**

```javascript
try {
  const result = await operation();
  return result;
} catch (error) {
  console.error(error);
  throw new Error('Operation failed');
}
```

**New:**

```typescript
const [ok, error, result] = await t(operation());
if (!ok) {
  log?.error(error, 'Operation failed');
  throw error;
}
return result;
```

### 5. Pagination

**Legacy:**

```javascript
const page = parseInt(req.query.page) || 1;
const limit = parseInt(req.query.limit) || 20;
const offset = (page - 1) * limit;

const items = await Model.query().limit(limit).offset(offset);
```

**New:**

```typescript
import { paginate } from '@clickmax/api-utils';

const query = this.db
  .selectFrom('domain.Model')
  .where('ownerId', '=', ownerId)
  .selectAll();

return await paginate(query, {
  page: req.query.page,
  limit: req.query.limit
});
```

### 6. File Upload/S3 Integration

**Legacy:**

```javascript
const s3 = new AWS.S3();
await s3
  .putObject({
    Bucket: 'clickmax-projects',
    Key: `${userId}/assets/${filename}`,
    Body: buffer
  })
  .promise();
```

**New:**

```typescript
const url = await this.s3.projects.upload(
  [ownerId, 'assets', filename],
  buffer,
  {
    contentType: file.mimetype,
    metadata: { uploadedBy: ownerId }
  }
);
```

### 7. Queue Integration

**Legacy:**

```javascript
await queue.add('publish', {
  pageId,
  html,
  css
});
```

**New:**

```typescript
await this.queues.page.add(
  'publishV2',
  {
    pageId,
    body: html,
    css
  },
  {
    removeOnComplete: 500,
    attempts: 3
  }
);
```

### 8. Cross-Domain Communication

**Legacy:**

```javascript
const response = await fetch(`${API_URL}/payments/checkout`, {
  headers: { Cookie: req.headers.cookie }
});
```

**New:**

```typescript
// Using SDK
const checkoutData = await this.paymentsApi.getCheckout(
  { pageId },
  { headers: { Cookie: req.headers.cookie } }
);

// Using internal service auth
const headers = {
  [Env.CLICKMAX_INTERNAL_HEADER]: Env.CLICKMAX_INTERNAL_SECRET,
  [Env.CLICKMAX_INTERNAL_HEADER_OID]: ownerId
};
```

## Testing Migration

### 1. Create Test Structure

```typescript
// servers/<domain>-api/src/<feature>/test/<feature>.test.ts
import { describe, it, expect } from 'vitest';
import { createTestEnv } from '../test-utils';

describe('YourService', () => {
  const testEnv = createTestEnv();

  it('should create model', async () => {
    const user = await testEnv.createUser();

    const model = await testEnv.services.yourModel.create(
      { name: 'Test Model' },
      user.id,
      null
    );

    expect(model.name).toBe('Test Model');
    expect(model.userId).toBe(user.id);
  });
});
```

### 2. Test Cross-Domain Interactions

```typescript
it('should handle cross-domain operation', async () => {
  // Create data in multiple domains
  const user = await testEnv.createUser();
  const product = await testEnv.createProduct(user.id);

  // Test operation that spans domains
  const result = await testEnv.services.yourModel.createWithProduct(
    { name: 'Test', productId: product.id },
    user.id,
    null
  );

  expect(result.productId).toBe(product.id);
});
```

## Checklist

### Pre-Migration

- [ ] Identify domain boundaries
- [ ] Map all database tables
- [ ] Document external dependencies
- [ ] List all API endpoints
- [ ] Identify cross-domain queries
- [ ] Review authentication patterns

### Database Migration

- [ ] Create Prisma schema files
- [ ] Add schema declaration to all models
- [ ] Add standard timestamps
- [ ] Add soft delete support
- [ ] Create indexes for foreign keys
- [ ] Run prisma generate

### Service Implementation

- [ ] Create domain structure
- [ ] Implement TypeBox schemas
- [ ] Validate schemas with assertSchema
- [ ] Port service logic
- [ ] Add error handling with t()
- [ ] Implement pagination
- [ ] Add logging parameters

### Route Implementation

- [ ] Create route files
- [ ] Add authentication middleware
- [ ] Define OpenAPI schemas
- [ ] Use proper HTTP status codes
- [ ] Add request validation
- [ ] Test with generated SDK

### Testing

- [ ] Write integration tests
- [ ] Test error scenarios
- [ ] Validate type safety
- [ ] Test pagination
- [ ] Test soft delete
- [ ] Test cross-domain operations

### Documentation

- [ ] Update API documentation
- [ ] Document environment variables
- [ ] Add domain to ARCHITECTURE.md
- [ ] Update development setup
- [ ] Document breaking changes

### Deployment

- [ ] Update environment configs
- [ ] Run database migrations
- [ ] Update API gateway
- [ ] Monitor for errors
- [ ] Validate performance

## Best Practices

1. **Type Safety First**: Always define types in Prisma, validate with TypeBox
2. **Domain Boundaries**: Keep domains independent, use SDKs for communication
3. **Error Handling**: Use the `t()` helper for consistent error handling
4. **Logging**: Always accept logger as parameter, never store in constructor
5. **Testing**: Write integration tests, avoid mocks
6. **Events**: Dispatch domain events for important state changes
7. **Transactions**: Use database transactions for multi-step operations
8. **Pagination**: Always paginate list endpoints
9. **Soft Delete**: Implement soft delete for data recovery
10. **Performance**: Use indexes, avoid N+1 queries

## Conclusion

This migration guide provides a systematic approach to transforming legacy monolithic modules into modern, type-safe domain services. By following these patterns and practices, you can ensure a consistent, maintainable, and scalable architecture across all domains.

Remember: The goal is not just to port code, but to improve it by leveraging TypeScript's type system, domain-driven design principles, and modern architectural patterns.
