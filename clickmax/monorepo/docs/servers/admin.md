# Admin API - Administrative Functions Service

## Overview

Admin API provides backend services for administrative functions across the Clickmax platform, including client management, owner operations, product administration, and project oversight.

## Service Details

- **Package Name**: `@clickmax/admin-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Client Management
- Client account administration
- Client onboarding and setup
- Client configuration management
- Client access control

### 2. Owner Operations
- Platform owner management
- Multi-tenancy administration
- Owner permissions and roles
- Cross-client operations

### 3. Product Administration
- Product catalog management
- Product configuration
- Feature flag management
- Product lifecycle operations

### 4. Project Oversight
- Cross-project administration
- Project approval workflows
- Global project settings
- Project compliance monitoring

## Module Structure

```
src/
├── clients/           # Client management operations
├── owners/            # Owner and tenant management
├── products/          # Product administration
├── projects/          # Project oversight
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
└── plugin.ts          # Fastify plugin configuration
```

## Key Features

### Multi-Tenant Administration
- Client isolation and management
- Cross-tenant reporting
- Resource allocation
- Usage monitoring

### User Management
- Administrator user management
- Role-based access control
- Permission matrix administration
- Audit trail maintenance

### System Configuration
- Platform-wide settings
- Feature flag management
- Service configuration
- Integration settings

### Monitoring and Analytics
- System health monitoring
- Usage analytics
- Performance metrics
- Administrative reporting

## Configuration

### Environment Variables
Admin API requires environment variables for:
- Database connections
- Authentication settings
- Administrative permissions
- External service integrations

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Admin Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## Security Considerations

### Administrative Access
- Enhanced authentication requirements
- Multi-factor authentication
- IP whitelisting
- Session management

### Audit and Compliance
- Comprehensive audit logging
- Change tracking
- Compliance reporting
- Data retention policies

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `fastify` - Web framework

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

2. Set up environment variables (ensure admin credentials are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Related Services

- **Admin Web**: Frontend administrative interface
- **All APIs**: Cross-platform administration
- **CRM**: Customer and client data
- **Analytics**: Administrative reporting

## Architecture Notes

- Implements strict role-based access control
- Provides cross-service administrative capabilities
- Maintains comprehensive audit trails
- Supports multi-tenant operations
