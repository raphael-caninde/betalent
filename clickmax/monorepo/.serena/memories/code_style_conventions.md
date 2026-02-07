# Clickmax Code Style & Conventions

## Code Formatting (Biome)
- **Formatter**: Biome (configured in `biome.json`)
- **Semicolons**: As needed (`asNeeded`)
- **Trailing Commas**: Always (`all`)
- **Extending**: `@arthurfiorette/biomejs-config`

## TypeScript Configuration
- **Target**: ESNext
- **Module**: NodeNext
- **Strict Mode**: Enabled with all strict checks
- **Source Maps**: Enabled
- **Import Helpers**: Enabled (`tslib`)
- **Isolated Modules**: True

## Naming Conventions
- **Files**: `kebab-case.ts`
- **Classes**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Database Fields**: `snake_case` (converted to `camelCase` in TypeScript)
- **Directories**: `kebab-case`

## Function Style
```typescript
// ✅ Use function declarations
function processData(data: Data) {}

// ❌ Avoid arrow functions (except for callbacks)
const processData = (data: Data) => {};
```

## Error Handling
```typescript
// ✅ Use 'try' library for error handling
const [ok, error, result] = await t(operation());
if (!ok) {
  log?.error(error, 'Operation failed');
  throw error;
}

// ❌ Don't use try-catch blocks
```

## Logging
```typescript
// ✅ Pass logger as parameter
async function process(data: Data, log: FastifyBaseLogger | null) {
  log?.info({ data }, 'Processing');
}

// ❌ Don't store logger in constructor or class property
```

## Code Comments
- **General Rule**: Avoid comments unless absolutely necessary
- **When to Comment**: Complex business logic, non-obvious decisions
- **Documentation**: Use JSDoc for public APIs

## Database Conventions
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

## API Route Pattern
```typescript
app.post('/resource', {
  onRequest: app.authorize,
  schema: {
    tags: ['Resource'],
    operationId: 'createResource',
    body: CreateResourceSchema,
    response: { '201': ResourceSchema, '400': ErrorSchema }
  }
}, async function (req) {
  return await this.services.resource.create(req.body, req.session.user.id, req.log);
});
```

## Service Pattern
```typescript
export class ResourceService {
  constructor(
    private db: Kysely<ClickmaxDb>,
    private dispatcher: Dispatcher | null
  ) {}

  async create(data: CreateInput, ownerId: string, log: FastifyBaseLogger | null) {
    const [ok, error, result] = await t(this.performCreate(data, ownerId));
    if (!ok) {
      log?.error(error, 'Resource creation failed');
      throw error;
    }
    await this.dispatcher?.dispatch('resource.created', { id: result.id, ownerId });
    return result;
  }
}
```