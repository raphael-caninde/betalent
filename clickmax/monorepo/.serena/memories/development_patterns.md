# Clickmax Development Patterns

## Type Safety Architecture

### Type Flow Pipeline
```
Prisma Schema → Kysely Types → TypeBox Schemas → OpenAPI → TypeScript SDK → Frontend
```

### Schema Definition Pattern
```typescript
// In models/src/<domain>/schema.ts
export const UserSchema = Type.Object({
  id: Uuid,
  email: EmailSchema,
  name: Type.String({ minLength: 1, maxLength: 255 }),
  createdAt: DateSchema,
  updatedAt: DateSchema,
  deletedAt: Nullable(DateSchema)
});

// Validate schema matches database types
assertSchema<typeof UserSchema, UserInsert>(true);
```

### JSON Field Handling
```typescript
// Use fixInnerSnakeCase for JSON aggregations
const messages = await this.db
  .selectFrom('hermes.Messages')
  .select((eb) => [
    jsonArrayFrom(
      eb.selectFrom('hermes.MessageContents')
        .selectAll()
        .whereRef('messageId', '=', 'hermes.Messages.id')
    ).as('contents')
  ])
  .execute();

// Fix inner JSON snake_case fields
this.db.fixInnerSnakeCase(messages, 'contents');
```

## Service Implementation Patterns

### Standard Service Structure
```typescript
export class DomainService {
  constructor(
    private db: Kysely<ClickmaxDb>,
    private dispatcher: DomainDispatcher | null
  ) {}

  async create(data: CreateInput, ownerId: string, log: FastifyBaseLogger | null) {
    const [ok, error, result] = await t(this.validateAndCreate(data, ownerId));
    if (!ok) {
      log?.error(error, 'Creation failed');
      throw error;
    }
    await this.dispatcher?.dispatch('resource.created', { id: result.id, ownerId });
    return result;
  }
}
```

### Query Execution Pattern
```typescript
// ✅ For operations without return values
await this.db
  .updateTable('Resources')
  .set('status', 'completed')
  .where('id', 'in', completedIds)
  .execute();

// ❌ Avoid when return value is not needed
await this.db
  .updateTable('Resources')
  .set('status', 'completed')
  .where('id', 'in', completedIds)
  .executeTakeFirstOrThrow();
```

## Frontend Patterns

### Repository Pattern
```typescript
export const resourceRepository = {
  list: (params) => httpClient.get<PaginatedResponse<Resource>>('/resources', { params }),
  getById: (id) => httpClient.get<Resource>(`/resources/${id}`),
  create: (data) => httpClient.post<Resource>('/resources', data)
};
```

### React Query Integration
```typescript
export function useResourceList(params: ResourceListParams) {
  return useQuery({
    queryKey: ['resources', 'list', params],
    queryFn: () => resourceRepository.list(params),
    staleTime: 5 * 60 * 1000 // 5 minutes
  });
}
```

## Common Implementation Patterns

### Pagination
```typescript
export const PaginationInputSchema = Type.Object({
  page: Type.Optional(Type.Integer({ minimum: 1, default: 1 })),
  limit: Type.Optional(Type.Integer({ minimum: 1, maximum: 100, default: 20 }))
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
async function softDelete(id: string, ownerId: string) {
  const result = await this.db
    .updateTable('resources')
    .set('deletedAt', new Date())
    .where('id', '=', id)
    .where('ownerId', '=', ownerId)
    .where('deletedAt', 'is', null)
    .executeTakeFirst();

  if (!result.numUpdatedRows) {
    throw new NotFoundError('Resource not found');
  }
}
```

### Search Pattern
```typescript
async function search(query: string, ownerId: string) {
  return await this.db
    .selectFrom('resources')
    .where('ownerId', '=', ownerId)
    .where('deletedAt', 'is', null)
    .where((eb) => eb.or([
      eb('name', 'ilike', `%${query}%`),
      eb('description', 'ilike', `%${query}%`)
    ]))
    .selectAll()
    .limit(50)
    .execute();
}
```

## Testing Patterns

### Integration Test Structure
```typescript
describe('ResourceService', () => {
  it('should create resource', async () => {
    const user = await testEnv.db
      .insertInto('api.users')
      .values(mockUser())
      .returningAll()
      .executeTakeFirstOrThrow();

    const resource = await testEnv.services.resource.create(
      { name: 'Test Resource' },
      user.id,
      null
    );

    expect(resource.name).toBe('Test Resource');
    expect(resource.ownerId).toBe(user.id);
  });
});
```