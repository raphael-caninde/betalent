# Hermes Worker - Email Processing Service

## Overview

Hermes Worker is a background processing service that handles asynchronous email operations for the Clickmax platform. It processes email queues, manages bulk email sending, handles delivery tracking, and executes email-related automation tasks.

## Service Details

- **Package Name**: `@clickmax/hermes-worker`
- **Port**: Not applicable (background worker)
- **Type**: Background Worker Service
- **Technology Stack**: Node.js, BullMQ, TypeScript

## Core Responsibilities

### 1. Email Queue Processing
- Asynchronous email sending
- Bulk email operations
- Priority-based email processing
- Email delivery scheduling

### 2. Template Processing
- Dynamic email template rendering
- Personalization and merge tag processing
- Multi-language email generation
- Template caching and optimization

### 3. Delivery Management
- Email provider routing and failover
- Delivery status tracking
- Bounce and complaint handling
- Retry mechanisms for failed sends

### 4. Event Processing
- Email delivery event handling
- Open and click tracking
- Unsubscribe processing
- Analytics event generation

## Module Structure

```
src/
├── close.ts           # Graceful shutdown handling
├── db.ts              # Database connection management
├── entrypoint.ts      # Application entry point
├── events.ts          # Email event processing
├── index.ts           # Main worker configuration
├── medicus.ts         # Health monitoring
└── redis.ts           # Redis connection management
```

## Key Features

### Email Processing Pipeline
- Queue-based email processing
- Template rendering and personalization
- Provider selection and load balancing
- Delivery confirmation tracking

### Multi-Provider Support
- SendGrid integration
- AWS SES support
- Mailgun integration
- SMTP fallback providers

### Performance Optimization
- Concurrent email processing
- Connection pooling
- Batch processing for bulk sends
- Intelligent rate limiting

### Monitoring and Analytics
- Real-time delivery tracking
- Email engagement metrics
- Provider performance monitoring
- Error tracking and alerting

## Configuration

### Environment Variables
Hermes Worker requires environment variables for:
- Database connections
- Redis configuration
- Email provider credentials
- Queue processing settings

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Hermes Worker",
  "test-types": "tsc --noEmit"
}
```

### Deployment Configuration
```json
{
  "deploy": "docker",
  "public": false
}
```

## Job Types

### Email Sending Jobs
- Single email delivery
- Bulk email campaigns
- Transactional emails
- Automated sequence emails

### Template Processing Jobs
- Template compilation
- Personalization rendering
- Multi-language processing
- A/B test variant generation

### Event Processing Jobs
- Delivery confirmation handling
- Bounce processing
- Complaint handling
- Engagement tracking

### Maintenance Jobs
- Queue cleanup and optimization
- Provider health checks
- Analytics data aggregation
- Failed email retry processing

## Email Provider Integration

### Provider Management
- Dynamic provider selection
- Health monitoring and failover
- Rate limiting per provider
- Cost optimization algorithms

### Delivery Optimization
- Send time optimization
- Recipient engagement scoring
- Content optimization
- Spam score monitoring

### Analytics Integration
- Real-time delivery tracking
- Engagement metrics collection
- Provider performance comparison
- Campaign effectiveness analysis

## Queue Architecture

### Job Queues
- High priority for transactional emails
- Standard priority for marketing emails
- Low priority for bulk operations
- Dead letter queue for failed jobs

### Processing Strategy
- Concurrent job execution
- Provider-aware load balancing
- Retry mechanisms with backoff
- Job timeout and cancellation

### Performance Monitoring
- Queue depth monitoring
- Processing throughput tracking
- Error rate analysis
- Resource utilization metrics

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Queue management
- `bullmq` - Job queue processing
- `ioredis` - Redis client
- Email provider SDKs

### Development Dependencies
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Integration Points

### With Hermes API
- Email job creation and queuing
- Template retrieval and caching
- Delivery status updates
- Analytics data reporting

### With Other Services
- **Flows API**: Automated email sequences
- **CRM**: Customer email preferences
- **Analytics**: Email performance data
- **Temis**: Project-based email sending

## Event Processing

### Email Events
- Delivery confirmations
- Bounce notifications
- Spam complaints
- Unsubscribe requests

### Engagement Events
- Email opens
- Link clicks
- Forward actions
- Reply tracking

### System Events
- Provider status changes
- Queue health updates
- Performance alerts
- Error notifications

## Error Handling

### Delivery Failures
- Automatic retry mechanisms
- Provider failover strategies
- Bounce categorization
- Delivery status reporting

### System Failures
- Graceful shutdown procedures
- Job state persistence
- Recovery mechanisms
- Alert generation

## Security and Compliance

### Email Security
- SPF, DKIM, and DMARC support
- Content validation and sanitization
- Secure template processing
- Anti-spam compliance

### Privacy Compliance
- GDPR compliance measures
- CAN-SPAM compliance
- Unsubscribe list management
- Data retention policies

## Monitoring and Observability

### Performance Metrics
- Email processing throughput
- Delivery success rates
- Provider response times
- Queue processing efficiency

### Health Monitoring
- Worker availability status
- Database connectivity
- Redis connectivity
- Provider API status

### Alerting
- High queue depth alerts
- Delivery failure notifications
- Provider downtime alerts
- Performance degradation warnings

## Testing

```bash
# Type checking
pnpm test-types

# Integration testing (requires test environment)
pnpm test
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

## Deployment

### Docker Deployment
- Containerized worker service
- Kubernetes deployment support
- Auto-scaling configuration
- Health check endpoints

### Production Considerations
- Multi-instance deployment
- Load balancing
- Resource allocation
- Monitoring and alerting

## Performance Tuning

### Concurrency Settings
- Worker process configuration
- Job concurrency limits
- Memory allocation optimization
- CPU utilization management

### Queue Configuration
- Priority queue settings
- Job retention policies
- Retry configurations
- Timeout parameters

## Related Services

- **Hermes API**: Email management and templating
- **Redis**: Job queue storage
- **Database**: Email data and analytics storage
- **Email Providers**: External sending services
- **Flows Worker**: Marketing automation integration

## Architecture Notes

- Event-driven architecture for real-time email processing
- Queue-based system for scalable email delivery
- Multi-provider architecture for reliability and redundancy
- Microservice integration for comprehensive email workflows
