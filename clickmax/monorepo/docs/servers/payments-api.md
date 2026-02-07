# Payments API - Payment Processing Service

## Overview

Payments API handles all payment processing, transaction management, and financial operations within the Clickmax platform. It provides secure payment processing, subscription management, and integration with multiple payment providers.

## Service Details

- **Package Name**: `@clickmax/payments-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Payment Processing
- Credit card and payment method processing
- Payment gateway integrations
- Transaction validation and security
- PCI compliance management

### 2. Subscription Management
- Recurring payment processing
- Subscription lifecycle management
- Plan changes and upgrades/downgrades
- Billing cycle management

### 3. Transaction Management
- Payment tracking and logging
- Transaction history and reporting
- Refund and chargeback processing
- Payment reconciliation

### 4. Financial Reporting
- Revenue tracking and analytics
- Financial dashboards and metrics
- Tax calculation and reporting
- Commission and affiliate payments

## Module Structure

```
src/
├── core/              # Core payment processing logic
├── util/              # Utility functions and helpers
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
├── plugin.ts          # Fastify plugin configuration
├── routes.ts          # Route definitions
└── services.ts        # Service layer implementations
```

## Key Features

### Payment Gateways
- Multiple payment provider support
- Stripe integration
- PayPal integration
- Local payment methods
- Cryptocurrency support (where applicable)

### Security
- PCI DSS compliance
- Tokenization of sensitive data
- Fraud detection and prevention
- Secure data transmission

### Checkout Experience
- Optimized checkout flows
- One-click payments
- Guest checkout options
- Mobile-optimized payments
- Multi-currency support

### Webhooks and Events
- Real-time payment notifications
- Event-driven architecture
- External system integrations
- Automated reconciliation

## Configuration

### Environment Variables
Payments API requires specific environment variables including:
- Payment gateway credentials
- Database connection settings
- Redis configuration
- Security keys and certificates
- Webhook URLs and secrets

### Scripts
```json
{
  "build": "tsc",
  "checkout-offer": "pnpm cmm seed checkoutOffer -e .env",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "seed": "bash seed/dev.sh",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Payments Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## Special Features

### Seeding and Development
- `checkout-offer` command for creating test checkout scenarios
- Development seeding scripts for testing
- Mock payment processing for development environments

### Queue Integration
- Asynchronous payment processing
- Retry mechanisms for failed payments
- Scheduled payment processing
- Background reconciliation tasks

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Queue management for async processing
- `fastify` - Web framework
- Payment gateway SDKs (Stripe, PayPal, etc.)

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Security Considerations

### Data Protection
- No sensitive payment data stored in logs
- Encrypted data transmission
- Secure token handling
- Regular security audits

### Compliance
- PCI DSS compliance requirements
- GDPR data handling
- Financial regulations compliance
- Regional payment regulations

## Testing

```bash
# Run tests
pnpm test

# Run tests in development mode
pnpm test-dev

# Type checking
pnpm test-types

# Seed development data
pnpm seed
```

## Getting Started

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set up environment variables (ensure payment gateway credentials are configured)

3. Seed development data:
   ```bash
   pnpm seed
   ```

4. Start in development mode:
   ```bash
   pnpm dev
   ```

5. The service will be available at the configured port

## Integration Points

### With Other Services
- **Funnels API**: Checkout page integration
- **Flows Worker**: Automated payment actions
- **CRM**: Customer payment history
- **Analytics**: Revenue and conversion tracking
- **Affiliates**: Commission processing

### With Payment Workers
- **Payments Worker**: Asynchronous payment processing
- **Payments IoPay Proxy**: Payment gateway proxy service

## API Endpoints

### Payment Processing
- Payment initialization and processing
- Payment method management
- Transaction status checking
- Refund processing

### Subscription Management
- Subscription creation and management
- Plan changes and billing updates
- Subscription cancellation and pause

### Reporting
- Transaction history
- Revenue reporting
- Financial analytics
- Payment reconciliation

## Monitoring and Alerts

### Health Checks
- Payment gateway connectivity
- Database connectivity
- Queue processing status
- Transaction processing metrics

### Alerts
- Failed payment notifications
- High chargeback rates
- Suspicious activity detection
- Service availability issues

## Related Services

- **Payments Worker**: Asynchronous payment processing
- **Payments IoPay Proxy**: Payment gateway integration proxy
- **Funnels API**: Checkout flow integration
- **CRM**: Customer payment management
- **Analytics**: Revenue and payment analytics
