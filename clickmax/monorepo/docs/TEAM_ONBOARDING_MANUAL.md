# Clickmax Monorepo - Team Onboarding Manual

Welcome to the Clickmax development team! This manual will guide you through everything you need to know to start contributing effectively to our monorepo.

## Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Getting Started](#getting-started)
4. [Architecture Overview](#architecture-overview)
5. [Development Workflow](#development-workflow)
6. [Code Organization](#code-organization)
7. [Development Guidelines](#development-guidelines)
8. [Testing Strategy](#testing-strategy)
9. [Deployment Process](#deployment-process)
10. [Troubleshooting](#troubleshooting)
11. [Resources & Support](#resources--support)

---

## Overview

### What is Clickmax?

Clickmax is a comprehensive digital marketing platform that enables users to create, manage, and optimize marketing funnels, landing pages, and campaigns. Our platform consists of multiple interconnected services that work together to provide a seamless user experience.

### Monorepo Structure

We use a monorepo architecture to manage all our applications, services, and shared libraries in a single repository. This approach provides:

- **Code Sharing**: Shared libraries and utilities across all projects
- **Atomic Changes**: Make changes across multiple services in a single commit
- **Consistent Tooling**: Unified development, testing, and deployment processes
- **Better Dependency Management**: Clear visibility of inter-service dependencies

### Key Technologies

- **Package Manager**: pnpm (workspaces)
- **Build System**: Turbo (for monorepo orchestration)
- **Backend**: Node.js with Fastify
- **Frontend**: React with TypeScript
- **Database**: PostgreSQL, Redis, ClickHouse
- **Infrastructure**: Docker, Caddy (reverse proxy)
- **Environment Management**: dotenv-vault

---

## Prerequisites

### Required Software

1. **Node.js** (v20.15+)
2. **pnpm** (v9.15+)
3. **Docker** & **Docker Compose**
4. **Git**

### Recommended Tools

- **VS Code** with the following extensions:
  - TypeScript and JavaScript Language Features
  - Biome (code formatting/linting)
  - Docker
  - GitLens
- **Terminal**: iTerm2 (macOS) or Windows Terminal

### Account Access

Ensure you have access to:
- GitHub repository
- dotenv.org vault
- Linear (project management)
- Any other relevant development tools

---

## Getting Started

### 1. Repository Setup

```bash
# Clone the repository
git clone git@github.com:bilhon-technologies/monorepo.git
cd monorepo

# Install dependencies
pnpm install

# Download environment variables
pnpm denv login
pnpm denv pull
```

### 2. Environment Setup

```bash
# Start dependent services (databases, etc.)
pnpm dep-up

# Build the entire project
pnpm build

# Deploy database migrations
pnpm -r db-deploy
```

### 3. Start Development

```bash
# Start all services in development mode
pnpm dev

# OR start only backends (production mode) + frontends (dev mode)
pnpm start-back
# In another terminal:
pnpm dev-web
```

### 4. Verify Setup

- Open http://localhost in your browser
- Check that all services are running correctly
- Verify database connections

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Web Apps      │    │   API Servers   │    │   Workers       │
├─────────────────┤    ├─────────────────┤    ├─────────────────┤
│ • admin         │    │ • temis         │    │ • flows-worker  │
│ • delivery      │    │ • funnels-api   │    │ • hermes-worker │
│ • editor        │    │ • payments-api  │    │ • payments-work │
│ • flows         │    │ • hermes-api    │    └─────────────────┘
│ • funnels       │    │ • flows-api     │
│ • payments      │    │ • affiliates    │
│ • user          │    │ • products      │
└─────────────────┘    │ • crm           │
                       └─────────────────┘
```

### Core Services

#### Backend Services (`/servers`)

1. **temis**: Projects management API
2. **funnels-api**: Funnel creation and management
3. **payments-api**: Payment processing and transactions
4. **hermes-api**: Email/communication service
5. **flows-api**: Marketing automation flows
6. **affiliates**: Affiliate program management
7. **products**: Product catalog management
8. **crm**: Customer relationship management
9. **admin**: Administrative functions
10. **editor**: Content editor backend

#### Frontend Applications (`/web`)

1. **admin**: Administrative dashboard
2. **delivery**: Content delivery interface
3. **editor**: Visual content editor
4. **flows**: Flow builder interface
5. **funnels**: Funnel builder
6. **payments**: Payment management
7. **user**: End-user interface

#### Worker Services

- **flows-worker**: Processes marketing automation
- **hermes-worker**: Handles email sending
- **payments-worker**: Processes payments asynchronously

### Shared Libraries (`/libs`)

- **api-utils**: Common API utilities
- **auth**: Authentication/authorization
- **clickhouse**: ClickHouse database utilities  
- **constants**: Shared constants
- **envs**: Environment variable management
- **otel**: OpenTelemetry observability
- **queues**: Queue management (BullMQ)
- **sentry**: Error tracking
- **storage**: File storage utilities
- **tsconfig**: TypeScript configurations

### Data Layer

#### Databases

- **PostgreSQL**: Primary relational database
- **Redis**: Caching and session storage
- **ClickHouse**: Analytics and event tracking
- **S3Mock**: Local file storage simulation

#### Models & Schemas (`/models`, `/base`, `/events`)

- Type definitions and database schemas
- Event schemas for inter-service communication
- Shared data models

---

## Development Workflow

### Branch Naming Convention

All branches must be prefixed with your GitHub username:

✅ **Correct**: `andretessman/feature-project-api`  
❌ **Incorrect**: `feature-project-api`

### Pull Request Process

1. **Create Feature Branch**
   ```bash
   git checkout -b yourusername/feature-description
   ```

2. **Make Changes**
   - Follow coding standards
   - Add tests for new functionality
   - Update documentation if needed

3. **Test Changes**
   ```bash
   pnpm test
   pnpm lint
   pnpm test-types
   ```

4. **Create Pull Request**
   - Title must end with Linear issue ID (e.g., "Fix button color CXD-13")
   - Provide clear description of changes
   - Link to relevant Linear issues

5. **Code Review**
   - Address feedback from reviewers
   - Ensure CI/CD passes

6. **Merge**
   - Squash and merge when approved
   - Delete feature branch

### Daily Development

#### Starting Work

```bash
# Get latest changes
git pull origin main

# Start development environment
pnpm dep-up
pnpm dev
```

#### Making Changes

```bash
# Make your changes...

# Format and lint code
pnpm format
pnpm lint-fix

# Run tests
pnpm test

# Build to verify everything works
pnpm build
```

#### Debugging

```bash
# View logs from dependent services
pnpm dep-logs -f

# Reset databases if needed
pnpm dep-down -v
pnpm dep-up
pnpm -r db-deploy
```

---

## Code Organization

### Project Structure

```
monorepo/
├── servers/          # Backend API services
├── web/             # Frontend applications  
├── libs/            # Shared libraries
├── packages/        # Utility packages
├── design/          # Design system & UI components
├── sdk/             # Client SDKs
├── models/          # Data models & schemas
├── base/            # Base configurations
├── events/          # Event schemas
├── aliases/         # Module aliases
├── infra/           # Infrastructure configs
├── .env             # Environment variables
├── package.json     # Root package configuration
├── turbo.json       # Turbo build configuration
└── pnpm-workspace.yaml # Workspace configuration
```

### Service Structure (Example: `servers/temis`)

```
servers/temis/
├── src/
│   ├── projects/         # Feature module
│   │   ├── models.ts     # Data schemas/types
│   │   ├── route.ts      # API routes
│   │   └── service.ts    # Business logic
│   ├── auth/            # Another feature module
│   ├── app.ts           # App configuration
│   └── server.ts        # Server entry point
├── prisma/              # Database schema
├── package.json         # Service dependencies
└── tsconfig.json        # TypeScript config
```

### Naming Conventions

#### Files & Directories
- **kebab-case** for files/directories: `user-profile.ts`
- **PascalCase** for components: `UserProfile.tsx`
- **camelCase** for variables/functions: `getUserProfile`

#### API Routes
- **RESTful** patterns: `GET /api/projects`, `POST /api/projects`
- **Kebab-case** for multi-word resources: `/project-templates`

#### Database
- **snake_case** for tables/columns: `user_profiles`, `created_at`
- **Descriptive** names: `user_subscription_plans` not `usp`

---

## Development Guidelines

### TypeScript Best Practices

1. **Use Strict Mode**
   ```typescript
   // Always enable strict type checking
   "strict": true
   ```

2. **Define Clear Types**
   ```typescript
   // Use TypeBox for API schemas
   export const CreateProjectSchema = Type.Object({
     name: Type.String(),
     ownerId: Uuid,
   })
   
   export type CreateProjectSchema = Static<typeof CreateProjectSchema>
   ```

3. **Avoid `any`**
   ```typescript
   // ❌ Bad
   const data: any = await api.getData()
   
   // ✅ Good  
   const data: UserProfile = await api.getUserProfile()
   ```

### API Development

#### Schema Definition (TypeBox)

```typescript
// models.ts
import { Type, type Static } from '@sinclair/typebox'

export type CreateUserSchema = Static<typeof CreateUserSchema>
export const CreateUserSchema = Type.Object({
  email: Type.String({ format: 'email' }),
  name: Type.String({ minLength: 1 }),
  role: Type.Union([
    Type.Literal('admin'),
    Type.Literal('user')
  ])
})
```

#### Route Implementation

```typescript
// route.ts
import { tp } from '@clickmax/api-utils'

export const usersRoutes = tp(async (scope) => {
  scope.post('/users', {
    onRequest: scope.authorize,
    schema: {
      tags: ['Users'],
      operationId: 'createUser',
      body: CreateUserSchema,
      response: { '2xx': UserSchema }
    }
  }, async function (req) {
    return this.services.users.createUser(req.body, req.session.user.id)
  })
})
```

#### Service Layer

```typescript
// service.ts
export class UsersService {
  constructor(public readonly apiDb: ApiKyselyDb) {}
  
  async createUser(data: CreateUserSchema, requesterId: string): Promise<User> {
    // Implementation here
    const user = await this.apiDb
      .insertInto('users')
      .values({
        ...data,
        id: generateId(),
        created_by: requesterId,
        created_at: new Date()
      })
      .returningAll()
      .executeTakeFirstOrThrow()
    
    return user
  }
}
```

### Frontend Development

#### Component Structure

```typescript
// UserProfile.tsx
import { useQuery } from '@tanstack/react-query'
import { api } from '@/lib/api'

interface UserProfileProps {
  userId: string
}

export function UserProfile({ userId }: UserProfileProps) {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ['user', userId],
    queryFn: () => api.users.getUser(userId)
  })

  if (isLoading) return <div>Loading...</div>
  if (error) return <div>Error: {error.message}</div>

  return (
    <div className="user-profile">
      <h1>{user.name}</h1>
      <p>{user.email}</p>
    </div>
  )
}
```

### Error Handling

#### Backend

```typescript
import { httpErrors } from '@fastify/sensible'

// Use standard HTTP errors
if (!user) {
  throw httpErrors.notFound('User not found')
}

if (!hasPermission) {
  throw httpErrors.forbidden('Insufficient permissions')
}
```

#### Frontend

```typescript
// Use React Query for error handling
const { data, error, isError } = useQuery({
  queryKey: ['users'],
  queryFn: fetchUsers,
  retry: 3,
  retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000)
})

if (isError) {
  return <ErrorBoundary error={error} />
}
```

---

## Testing Strategy

### Unit Testing

```typescript
// user.service.test.ts
import { describe, it, expect, beforeEach } from 'vitest'
import { UserService } from './user.service'

describe('UserService', () => {
  let service: UserService
  
  beforeEach(() => {
    service = new UserService(mockDb)
  })
  
  it('should create user successfully', async () => {
    const userData = { name: 'John', email: 'john@example.com' }
    const user = await service.createUser(userData)
    
    expect(user.name).toBe('John')
    expect(user.email).toBe('john@example.com')
  })
})
```

### Integration Testing

```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm --filter=@clickmax/temis test

# Run tests in watch mode
pnpm --filter=@clickmax/temis test --watch
```

### Testing Commands

- `pnpm test`: Runs all tests
- `pnpm test-types`: Type checking
- `pnpm lint`: Code linting
- `pnpm lint-fix`: Auto-fix linting issues

---

## Deployment Process

### Development Deployment

```bash
# Build everything
pnpm build

# Start in production mode locally
pnpm start
```

### Environment Variables

We use dotenv-vault for environment management:

```bash
# Login to dotenv-vault
pnpm denv login

# Pull latest environment variables
pnpm denv pull

# List available keys
pnpm denv keys
```

### CI/CD Pipeline

Our deployment pipeline:

1. **Code Push** → triggers CI
2. **Build & Test** → runs tests and builds
3. **Deploy to Staging** → automatic deployment
4. **Manual Deploy to Production** → after approval

---

## Troubleshooting

### Common Issues

#### Port Conflicts

```bash
# Kill processes using ports
lsof -ti:3000 | xargs kill
lsof -ti:5432 | xargs kill
```

#### Database Issues

```bash
# Reset all databases
pnpm dep-down -v
pnpm dep-up
pnpm -r db-deploy
```

#### Build Issues

```bash
# Clean and rebuild
pnpm clean
rm -rf node_modules
pnpm install
pnpm build
```

#### Environment Issues

```bash
# Re-download environment variables
pnpm denv pull

# Check environment variables are loaded
cat .env | grep CLICKMAX_DB
```

### Debug Mode

```bash
# Enable debug logging
DEBUG=* pnpm dev

# View service logs
pnpm dep-logs -f
```

### Performance Issues

```bash
# Check service status
docker ps

# Monitor resource usage
docker stats
```

---

## Resources & Support

### Documentation

- [TypeBox Documentation](https://github.com/sinclairzx81/typebox)
- [Fastify Documentation](https://www.fastify.io/)
- [Turbo Documentation](https://turbo.build/)
- [pnpm Documentation](https://pnpm.io/)

### Internal Resources

- **Linear**: Project management and issue tracking
- **GitHub**: Code repository and PR reviews  
- **dotenv.org**: Environment variable management

### Getting Help

1. **Slack/Teams**: Ask in development channels
2. **GitHub Issues**: For bugs and feature requests
3. **Code Reviews**: Learn from PR feedback
4. **Pair Programming**: Schedule sessions with team members

### Key Contacts

- **Tech Lead**: [Name] - Architecture and technical decisions
- **DevOps**: [Name] - Infrastructure and deployment
- **QA Lead**: [Name] - Testing and quality assurance

---

## Quick Reference

### Essential Commands

```bash
# Setup
pnpm install && pnpm denv pull && pnpm dep-up && pnpm build && pnpm -r db-deploy

# Development
pnpm dev                    # Start all services
pnpm dev-web               # Start only web apps
pnpm start-back            # Start only backend services

# Testing & Quality
pnpm test                  # Run tests
pnpm lint                  # Check code quality
pnpm lint-fix              # Fix code issues
pnpm format                # Format code

# Database
pnpm -r db-deploy          # Deploy migrations
pnpm -r db-reset           # Reset databases

# Dependencies
pnpm dep-up                # Start services
pnpm dep-down              # Stop services
pnpm dep-logs -f           # Follow logs
```

### Project Locations

- **APIs**: `servers/[service-name]/src`
- **Web Apps**: `web/[app-name]/src`
- **Shared Libraries**: `libs/[lib-name]/src`
- **Database Schemas**: `models/[service-name]/prisma`
- **Environment**: `.env` (root)

---

Welcome to the team! This manual should get you started, but don't hesitate to ask questions. We're here to help you succeed! 🚀
