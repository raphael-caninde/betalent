# Temis - Projects Management API

## Overview

Temis is the core projects management API service in the Clickmax platform. It handles project lifecycle management, including creation, configuration, analytics, delivery settings, and mobile app configurations.

## Service Details

- **Package Name**: `@clickmax/temis`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Project Management
- Project creation and configuration
- Project lifecycle management
- Project metadata and settings
- Project ownership and permissions

### 2. Analytics Integration
- Project analytics tracking
- Performance metrics collection
- User behavior analysis

### 3. Delivery Management
- Content delivery configuration
- Delivery pipeline management
- Distribution settings

### 4. Mobile App Support
- Mobile app configurations
- Mobile-specific project settings
- App store integration data

### 5. Funnel Integration
- Project-funnel relationships
- Funnel configuration within projects
- Cross-service communication

## Module Structure

```
src/
├── analytics/          # Analytics and metrics tracking
├── delivery/          # Content delivery management
├── events/            # Event handling and processing
├── funnels/           # Funnel integration and management
├── mobile/            # Mobile app configurations
├── projects/          # Core project management
│   ├── models.ts      # Project data schemas
│   ├── route.ts       # API endpoints
│   └── service.ts     # Business logic
├── entrypoint.ts      # Application entry point
└── index.ts           # Main app configuration
```

## API Endpoints

### Projects

#### Core Project Operations
- `GET /projects` - List user projects
- `POST /projects` - Create new project
- `GET /projects/:projectSlug` - Get project details
- `PUT /projects/:projectSlug` - Update project
- `DELETE /projects/:projectSlug` - Delete project

#### Project Domains
- `GET /projects/:projectSlug/domains` - List project domains

#### Project Images
- `PUT /projects/:projectSlug/cover-image` - Update cover image
- `PUT /projects/:projectSlug/icon-image` - Update icon image

#### Affiliate Projects
- `POST /projects-affiliates` - Create affiliate projects
- `POST /projects-affiliates/internal` - Create internal affiliate projects
- `DELETE /projects/destroy-affiliates` - Remove affiliates

#### Project Verification
- `POST /projects/verify` - Verify project name/settings

## Data Models

### Project Schema
```typescript
export type ProjectSchema = Static<typeof ProjectSchema>
export const ProjectSchema = Type.Object({})
```

### Create Project Schema
```typescript
export type CreateProjectSchema = Static<typeof CreateProjectSchema>
export const CreateProjectSchema = Type.Object({
  name: Type.String(),
})
```

### Update Project Schema
```typescript
export type UpdateProjectSchema = Static<typeof UpdateProjectSchema>
export const UpdateProjectSchema = Type.Object({
  name: Type.String(),
  setup: Type.Object({
    confirmedWebhook: Type.Boolean(),
    checkoutLink: Type.Optional(Type.String()),
    useClickmaxDomain: Type.Boolean(),
    funnelId: Type.Optional(Uuid),
  }),
})
```

### Affiliate Projects Schema
```typescript
export type CreateAffiliateProjectsSchema = Static<typeof CreateAffiliateProjectsSchema>
export const CreateAffiliateProjectsSchema = Type.Object({
  ownerId: Uuid,
  sourceProjectId: Uuid,
  sourcePagesIds: Type.Array(Type.String()),
  sourceFunnelsIds: Type.Array(Type.String()),
})
```

## Service Implementation

### ProjectsService
The main service class handles all project-related business logic:

```typescript
export class ProjectsService {
  constructor(public readonly apiDb: ApiKyselyDb) {}
  
  // Core methods (currently throwing notImplemented errors)
  async listProjects(ownerId: string)
  async createProject(data: CreateProjectSchema, ownerId: string)
  async showProject(projectSlug: string, ownerId: string)
  async updateProject(projectSlug: string, data: UpdateProjectSchema, ownerId: string)
  async deleteProject(projectSlug: string, ownerId: string)
  async createAffiliateProjects(data: CreateAffiliateProjectsSchema, ownerId: string)
  async createInternalAffiliateProjects(data: CreateInternalAffiliateProjectsSchema, ownerId: string)
  async destroyAffiliates(affiliates: DestroyAffiliatesSchema, ownerId: string)
  async verify(projectName: string, ownerId: string)
  async updateCoverImage(projectSlug: string, mimetype: string, ownerId: string)
  async updateIconImage(projectSlug: string, mimetype: string, ownerId: string)
  async listProjectDomains(projectSlug: string, ownerId: string)
}
```

## Configuration

### Environment Variables
Temis requires standard Clickmax environment variables including:
- Database connection settings
- Redis configuration
- Authentication settings
- File storage configuration

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Temis",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## Development Status

⚠️ **Note**: Many service methods are currently not implemented and throw `httpErrors.notImplemented()`. This service appears to be in active development.

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@fastify/sensible` - HTTP error handling
- `fastify` - Web framework

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Testing

```bash
# Run tests
pnpm test

# Run tests in development mode
pnpm test-dev

# Type checking
pnpm test-types
```

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set up environment variables (ensure `.env` is configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

4. The service will be available at the configured port

## Related Services

- **Funnels API**: Integration for funnel management within projects
- **Affiliates API**: Handles affiliate project relationships
- **Editor API**: Content management for projects
- **Analytics**: Project performance tracking

## Notes for Developers

- This service uses TypeBox for schema validation
- All routes require authorization (`scope.authorize`)
- Service methods are prepared but need implementation
- Consider implementing proper error handling for production
- Database operations use Kysely ORM
- File upload handling for images is configured but needs implementation
