# Funnels API - Funnel Management Service

## Overview

Funnels API is responsible for managing marketing funnels, including funnel creation, node/edge management, funnel flow logic, and integration with other Clickmax services.

## Service Details

- **Package Name**: `@clickmax/funnels-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Funnel Management
- Funnel creation, editing, and deletion
- Funnel templates and configurations
- Funnel metadata and settings
- Funnel versioning and history

### 2. Node Management
- Funnel node creation and configuration
- Node types (landing pages, forms, conditional logic, etc.)
- Node properties and settings
- Node validation and processing

### 3. Edge Management
- Connection between funnel nodes
- Flow logic and routing rules
- Conditional branching
- Edge validation and processing

### 4. Funnel Execution
- Runtime funnel processing
- User flow tracking
- Conversion analytics
- Performance monitoring

## Module Structure

```
src/
├── edges/             # Edge management and flow logic
├── funnels/           # Core funnel management
├── nodes/             # Node management and processing
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
├── plugin.ts          # Fastify plugin configuration
└── routes.ts          # Route definitions
```

## Key Features

### Funnel Builder
- Visual funnel creation interface backend
- Drag-and-drop node support
- Real-time funnel validation
- Template library management

### Flow Engine
- Runtime funnel execution
- Conditional logic processing
- User session management
- State persistence

### Analytics Integration
- Funnel performance tracking
- Conversion rate monitoring
- A/B testing support
- User behavior analysis

### Integration Points
- **Temis**: Project-funnel relationships
- **Editor API**: Content management for funnel pages
- **Payments API**: Checkout and payment processing
- **Analytics**: Performance tracking and reporting

## Configuration

### Environment Variables
Funnels API requires standard Clickmax environment variables including:
- Database connection settings
- Redis configuration
- Authentication settings
- Analytics configuration

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Funnels Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `fastify` - Web framework
- `@fastify/sensible` - HTTP error handling

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Development Guidelines

### Node Types
Common funnel node types include:
- **Landing Page**: Entry point pages
- **Form**: Data collection points
- **Conditional**: Logic branching
- **Action**: Automated actions
- **Checkout**: Payment processing
- **Thank You**: Completion pages

### Edge Logic
Edges define the flow between nodes:
- **Direct**: Simple progression
- **Conditional**: Based on user data/behavior
- **Split Test**: A/B testing branches
- **Time-based**: Delayed actions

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

- **Temis**: Project management and funnel associations
- **Editor API**: Content management for funnel pages
- **Payments API**: Checkout and payment processing
- **Flows API**: Marketing automation integration
- **Analytics**: Performance tracking and conversion data

## Architecture Notes

- Uses event-driven architecture for funnel execution
- Implements caching for improved performance
- Supports real-time funnel updates
- Provides webhook integration for external systems
- Maintains audit trails for funnel changes
