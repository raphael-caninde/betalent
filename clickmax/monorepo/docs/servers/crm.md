# CRM API - Customer Relationship Management Service

## Overview

CRM API provides comprehensive customer relationship management functionality, including analytics, dashboard operations, event processing, data ingestion, and job management for customer-focused operations.

## Service Details

- **Package Name**: `@clickmax/crm`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Customer Analytics
- Customer behavior analysis
- Segmentation and targeting
- Lifetime value calculations
- Predictive analytics

### 2. Dashboard Operations
- Customer management dashboards
- Real-time customer insights
- Performance metrics
- Reporting and visualization

### 3. Event Processing
- Customer interaction tracking
- Behavioral event processing
- Lifecycle event management
- Custom event handling

### 4. Data Ingestion
- Customer data import/export
- Third-party data integration
- Data cleansing and validation
- Real-time data streaming

### 5. Job Management
- Background job processing
- Scheduled customer operations
- Bulk data operations
- Automated workflows

## Module Structure

```
src/
├── analytics/         # Customer analytics and insights
├── dashboard/         # Dashboard operations and metrics
├── events/           # Event processing and tracking
├── ingest/           # Data ingestion and processing
├── job/              # Background job management
├── entrypoint.ts     # Application entry point
├── index.ts          # Main app configuration
└── plugin.ts         # Fastify plugin configuration
```

## Key Features

### Customer Data Management
- Unified customer profiles
- Data deduplication and merging
- Custom field management
- Data validation and quality control

### Segmentation Engine
- Dynamic customer segmentation
- Behavioral segmentation
- Demographic segmentation
- Custom segment creation

### Analytics Platform
- Customer journey analytics
- Conversion funnel analysis
- Retention and churn analysis
- Predictive modeling

### Communication Hub
- Multi-channel communication tracking
- Email interaction history
- Support ticket integration
- Communication preferences

## Configuration

### Environment Variables
CRM API requires environment variables for:
- Database connections
- Analytics service integrations
- External data source connections
- Job queue configurations

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Crm",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## API Endpoints

### Customer Management
- Customer profile CRUD operations
- Customer search and filtering
- Customer segmentation
- Customer lifecycle management

### Analytics
- Customer behavior analytics
- Segmentation analysis
- Performance metrics
- Custom reporting

### Data Operations
- Data import/export
- Data synchronization
- Data quality management
- Bulk operations

## Data Processing

### Event Streaming
- Real-time event processing
- Event validation and enrichment
- Event routing and distribution
- Event storage and archival

### Background Jobs
- Scheduled data processing
- Bulk customer operations
- Analytics calculations
- Data synchronization tasks

### Data Quality
- Duplicate detection and merging
- Data validation rules
- Data cleansing workflows
- Quality scoring

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Job processing queues
- `@clickmax/clickhouse` - Analytics database
- `fastify` - Web framework

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Integration Points

### With Other Services
- **Payments API**: Customer payment history
- **Flows API**: Customer automation workflows
- **Hermes API**: Communication history
- **Analytics**: Customer behavior data

### External Integrations
- Email service providers
- Customer support platforms
- Analytics platforms
- Data warehouses

## Data Architecture

### Customer Data Model
- Unified customer identity
- Interaction history
- Segmentation data
- Preference management

### Analytics Storage
- ClickHouse for analytics
- PostgreSQL for operational data
- Redis for caching
- Event streaming for real-time data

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

2. Set up environment variables (ensure database and analytics connections are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Performance Optimization

### Caching Strategy
- Customer profile caching
- Segmentation result caching
- Analytics query caching
- Real-time data caching

### Data Processing
- Batch processing for large datasets
- Stream processing for real-time events
- Parallel processing for analytics
- Optimized database queries

## Security and Privacy

### Data Protection
- PII data encryption
- Data access controls
- Audit logging
- Data retention policies

### Compliance
- GDPR compliance
- CCPA compliance
- Data subject rights
- Consent management

## Related Services

- **Admin API**: Customer administration
- **Payments API**: Customer payment data
- **Flows API**: Customer automation
- **Hermes API**: Customer communication
- **Analytics**: Customer insights

## Architecture Notes

- Event-driven architecture for real-time customer tracking
- Queue-based processing for scalable operations
- Multi-database architecture for different data needs
- Stream processing for real-time analytics
