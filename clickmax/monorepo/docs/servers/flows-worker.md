# Flows Worker - Marketing Automation Processing Service

## Overview

Flows Worker is a background processing service that executes marketing automation workflows created in the Flows API. It handles asynchronous flow execution, scheduled actions, and automated marketing sequences.

## Service Details

- **Package Name**: `@clickmax/flows-worker`
- **Port**: Not applicable (background worker)
- **Type**: Background Worker Service
- **Technology Stack**: Node.js, BullMQ, TypeScript

## Core Responsibilities

### 1. Flow Execution
- Asynchronous flow processing
- Sequential action execution
- Conditional logic handling
- Flow state management

### 2. Scheduled Actions
- Time-based automation triggers
- Delayed action execution
- Recurring workflow processing
- Calendar-based scheduling

### 3. Event Processing
- Real-time event handling
- Event-driven flow triggers
- Cross-service event integration
- Event validation and routing

### 4. Queue Management
- Job queue processing
- Priority-based execution
- Retry mechanisms and error handling
- Performance monitoring

## Module Structure

```
src/
├── util/              # Utility functions and helpers
├── close.ts           # Graceful shutdown handling
├── db.ts              # Database connection management
├── entrypoint.ts      # Application entry point
├── index.ts           # Main worker configuration
├── medicus.ts         # Health monitoring
└── redis.ts           # Redis connection management
```

## Key Features

### Workflow Processing
- Multi-step flow execution
- Branch and merge logic
- Error handling and recovery
- Progress tracking and logging

### Queue Integration
- BullMQ job processing
- Redis-based job storage
- Concurrent job execution
- Dead letter queue handling

### Health Monitoring
- Worker health checks
- Performance metrics collection
- Resource usage monitoring
- Alert generation

### Scalability
- Horizontal worker scaling
- Load balancing across workers
- Resource-aware job distribution
- Auto-scaling capabilities

## Configuration

### Environment Variables
Flows Worker requires environment variables for:
- Database connections
- Redis configuration
- Job queue settings
- External service integrations

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Flows Worker",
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

### Flow Execution Jobs
- Start flow execution
- Execute flow steps
- Handle conditional branches
- Complete flow execution

### Scheduled Action Jobs
- Time-based triggers
- Delayed actions
- Recurring tasks
- Calendar events

### Event Processing Jobs
- Event validation
- Event routing
- Event transformation
- Event storage

### Maintenance Jobs
- Queue cleanup
- Performance optimization
- Health checks
- Data synchronization

## Queue Architecture

### Job Queues
- High priority queue for time-sensitive flows
- Standard queue for regular flows
- Low priority queue for maintenance tasks
- Dead letter queue for failed jobs

### Job Processing
- Concurrent job execution
- Resource-aware scheduling
- Retry mechanisms with exponential backoff
- Job timeout and cancellation

### Performance Optimization
- Job batching for efficiency
- Resource pooling
- Connection caching
- Memory optimization

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Queue management
- `bullmq` - Job queue processing
- `ioredis` - Redis client

### Development Dependencies
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Integration Points

### With Flows API
- Flow definition retrieval
- Flow state updates
- Progress reporting
- Error notification

### With Other Services
- **Hermes API**: Email sending actions
- **CRM**: Customer data updates
- **Analytics**: Event tracking
- **Payments API**: Payment-triggered flows

## Error Handling

### Job Failures
- Automatic retry mechanisms
- Exponential backoff strategies
- Dead letter queue processing
- Error notification and alerting

### System Failures
- Graceful shutdown handling
- State persistence
- Recovery procedures
- Failover mechanisms

## Monitoring and Observability

### Performance Metrics
- Job processing throughput
- Queue depth monitoring
- Worker resource utilization
- Error rates and patterns

### Health Checks
- Worker availability
- Database connectivity
- Redis connectivity
- Queue processing status

### Alerting
- Job failure alerts
- Queue backup warnings
- Performance degradation alerts
- System health notifications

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

2. Set up environment variables (ensure database and Redis connections are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Deployment

### Docker Deployment
- Containerized worker service
- Kubernetes deployment ready
- Auto-scaling configuration
- Health check endpoints

### Production Considerations
- Multi-instance deployment
- Load balancing
- Resource allocation
- Monitoring and alerting

## Performance Tuning

### Concurrency Settings
- Worker process count
- Job concurrency limits
- Memory allocation
- CPU utilization optimization

### Queue Configuration
- Queue priorities
- Job retention policies
- Retry configurations
- Timeout settings

## Security Considerations

### Data Protection
- Secure job data handling
- Encrypted inter-service communication
- Access control validation
- Audit logging

### Resource Protection
- Rate limiting
- Resource quotas
- DoS protection
- Input validation

## Related Services

- **Flows API**: Flow definition and management
- **Redis**: Job queue storage
- **Database**: Flow state and data storage
- **Hermes Worker**: Email processing
- **All APIs**: Flow action execution

## Architecture Notes

- Event-driven architecture for real-time processing
- Queue-based system for scalable execution
- Microservice integration for action execution
- Fault-tolerant design for reliability
