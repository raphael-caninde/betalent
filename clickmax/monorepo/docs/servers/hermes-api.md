# Hermes API - Email and Communication Service

## Overview

Hermes API manages all email and communication functionality for the Clickmax platform, providing core communication services, routing, templating, and integration with external email providers.

## Service Details

- **Package Name**: `@clickmax/hermes-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Email Management
- Email composition and sending
- Email template management
- Email scheduling and automation
- Email delivery tracking

### 2. Communication Routing
- Multi-channel communication routing
- Provider selection and failover
- Delivery optimization
- Rate limiting and throttling

### 3. Template Engine
- Dynamic email template rendering
- Template versioning and management
- Personalization and merge tags
- A/B testing for templates

### 4. Delivery Tracking
- Email delivery status monitoring
- Open and click tracking
- Bounce and complaint handling
- Analytics and reporting

## Module Structure

```
src/
├── core/              # Core communication services
├── test/              # Testing utilities and mocks
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
├── plugin.ts          # Fastify plugin configuration
├── routes.ts          # Route definitions
└── services.ts        # Service layer implementations
```

## Key Features

### Multi-Provider Support
- SendGrid integration
- AWS SES integration
- Mailgun integration
- SMTP fallback support

### Advanced Templating
- Handlebars template engine
- Dynamic content insertion
- Conditional content blocks
- Template inheritance

### Delivery Optimization
- Provider selection algorithms
- Automatic failover
- Rate limiting per provider
- Delivery time optimization

### Analytics and Tracking
- Real-time delivery tracking
- Engagement analytics
- Campaign performance metrics
- Detailed reporting

## Configuration

### Environment Variables
Hermes API requires environment variables for:
- Email provider credentials
- Database connections
- Template storage settings
- Analytics tracking configuration

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Hermes Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## API Endpoints

### Email Operations
- Send individual emails
- Send bulk emails
- Schedule email delivery
- Cancel scheduled emails

### Template Management
- Template CRUD operations
- Template preview and testing
- Template versioning
- Template analytics

### Delivery Tracking
- Delivery status queries
- Engagement tracking
- Bounce and complaint handling
- Analytics data retrieval

### Configuration
- Provider settings management
- Rate limiting configuration
- Routing rules management
- Webhook configuration

## Email Providers Integration

### Provider Management
- Dynamic provider selection
- Health monitoring
- Automatic failover
- Load balancing

### Provider-Specific Features
- SendGrid: Advanced analytics and automation
- AWS SES: Cost-effective high-volume sending
- Mailgun: European data residency
- SMTP: Custom provider integration

## Template System

### Template Types
- Transactional emails
- Marketing campaigns
- System notifications
- Automated sequences

### Personalization
- Dynamic content insertion
- User-specific customization
- Conditional content blocks
- Multi-language support

### Testing and Preview
- Template preview functionality
- A/B testing support
- Spam score checking
- Rendering validation

## Webhook Processing

### Event Handling
- Delivery confirmations
- Bounce notifications
- Complaint handling
- Engagement tracking

### Event Processing
- Real-time webhook processing
- Event validation and verification
- Data transformation and storage
- Notification routing

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Email queue processing
- `fastify` - Web framework
- Email provider SDKs

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Queue Integration

Works closely with **Hermes Worker** for:
- Asynchronous email processing
- Batch email operations
- Retry mechanisms
- Delivery optimization

## Security and Compliance

### Email Security
- SPF, DKIM, and DMARC support
- Content validation and sanitization
- Attachment scanning
- Spam prevention

### Privacy Compliance
- GDPR compliance
- CAN-SPAM compliance
- Unsubscribe management
- Data retention policies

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

2. Set up environment variables (ensure email provider credentials are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Performance Optimization

### Caching Strategy
- Template caching
- Provider configuration caching
- Analytics data caching
- Rate limiting data caching

### Delivery Optimization
- Provider selection algorithms
- Send time optimization
- Batch processing
- Connection pooling

## Monitoring and Alerting

### Health Monitoring
- Provider availability monitoring
- Queue depth monitoring
- Delivery rate monitoring
- Error rate tracking

### Alerting
- Provider failure alerts
- High bounce rate alerts
- Queue backup alerts
- Performance degradation alerts

## Related Services

- **Hermes Worker**: Asynchronous email processing
- **Flows API**: Marketing automation integration
- **CRM**: Customer communication tracking
- **Analytics**: Email performance tracking

## Architecture Notes

- Event-driven architecture for real-time processing
- Queue-based system for scalable email delivery
- Multi-provider architecture for reliability
- Webhook processing for delivery tracking
