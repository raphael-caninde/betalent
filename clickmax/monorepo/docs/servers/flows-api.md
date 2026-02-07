# Flows API - Marketing Automation Service

## Overview

Flows API manages marketing automation workflows, providing tools for creating, managing, and executing automated marketing sequences and campaigns within the Clickmax platform.

## Service Details

- **Package Name**: `@clickmax/flows-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Flow Management
- Marketing flow creation and configuration
- Flow templates and presets
- Flow versioning and history
- Flow lifecycle management

### 2. Automation Engine
- Trigger-based flow execution
- Conditional logic processing
- Time-based automation
- User segmentation and targeting

### 3. Campaign Orchestration
- Multi-channel campaign coordination
- Email sequence management
- SMS and push notification flows
- Social media automation

### 4. Analytics and Optimization
- Flow performance tracking
- Conversion rate analysis
- A/B testing for flows
- Optimization recommendations

## Module Structure

```
src/
├── drawers/           # UI drawer components for flow builder
├── engine/            # Flow execution engine
├── events/            # Event handling and processing
├── flows/             # Core flow management
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
└── plugin.ts          # Fastify plugin configuration
```

## Key Features

### Flow Builder
- Visual flow creation interface
- Drag-and-drop flow design
- Template library
- Flow validation and testing

### Trigger System
- Event-based triggers
- Time-based triggers
- Behavioral triggers
- External API triggers

### Actions and Conditions
- Email sending actions
- SMS notifications
- Data updates
- Conditional branching
- Wait/delay actions

### Integration Points
- **Hermes API**: Email and communication
- **CRM**: Customer data and segmentation
- **Analytics**: Performance tracking
- **Payments API**: Purchase-based triggers

## Configuration

### Environment Variables
Flows API requires standard Clickmax environment variables including:
- Database connection settings
- Redis configuration
- Queue configuration
- External service APIs

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Flows Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## Flow Types

### Welcome Series
- New user onboarding
- Product education
- Feature introduction
- Engagement building

### Nurture Campaigns
- Lead nurturing
- Educational content delivery
- Relationship building
- Trust establishment

### Conversion Flows
- Abandoned cart recovery
- Purchase follow-up
- Upsell/cross-sell campaigns
- Retention campaigns

### Re-engagement
- Win-back campaigns
- Dormant user activation
- Churn prevention
- Loyalty programs

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Queue management
- `fastify` - Web framework

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Worker Integration

Works closely with **Flows Worker** for:
- Asynchronous flow execution
- Background processing
- Scheduled actions
- Queue management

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

- **Flows Worker**: Asynchronous flow execution
- **Hermes API**: Email and communication services
- **CRM**: Customer data and segmentation
- **Analytics**: Flow performance tracking
- **Funnels API**: Integration with funnel workflows

## Architecture Notes

- Event-driven architecture for real-time processing
- Queue-based system for scalable execution
- Microservice integration for specialized actions
- Caching for improved performance
- Audit trails for compliance and debugging
