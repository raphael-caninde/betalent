# Products API - Product Catalog Management Service

## Overview

Products API manages the product catalog functionality, including checkout processes, co-productions, deliverables, email integrations, and event processing for product-related operations.

## Service Details

- **Package Name**: `@clickmax/products-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. Product Catalog Management
- Product creation and configuration
- Product lifecycle management
- Product categorization and organization
- Product metadata and attributes

### 2. Checkout Operations
- Checkout process management
- Order creation and processing
- Payment integration
- Order fulfillment workflows

### 3. Co-Production Management
- Collaborative product development
- Partner product integrations
- Revenue sharing configurations
- Co-production workflow management

### 4. Deliverable Management
- Digital product delivery
- Physical product fulfillment
- Delivery tracking and status
- Customer delivery notifications

### 5. Email Integration
- Product-related email campaigns
- Order confirmation emails
- Delivery notifications
- Customer communication

## Module Structure

```
src/
├── checkout/          # Checkout process management
├── coproductions/     # Co-production operations
├── deliverables/      # Product delivery management
├── email/             # Email integration services
├── events/            # Event processing and tracking
├── entrypoint.ts      # Application entry point
├── index.ts           # Main app configuration
└── plugin.ts          # Fastify plugin configuration
```

## Key Features

### Product Management
- Comprehensive product catalog
- Product variants and options
- Inventory management
- Pricing and discount management

### Checkout Experience
- Optimized checkout flows
- Multiple payment methods
- Guest checkout options
- Cart abandonment recovery

### Digital Delivery
- Automated digital product delivery
- Download link generation
- Access control and permissions
- Usage tracking and analytics

### Partner Integration
- Co-production partner management
- Revenue sharing automation
- Partner portal access
- Collaborative product development

## Configuration

### Environment Variables
Products API requires environment variables for:
- Database connections
- Payment gateway integrations
- Email service configurations
- Partner API credentials

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --trace-exit --enable-source-maps dist/entrypoint.js | clickmax-sentry Products Api",
  "test": "vitest run",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## API Endpoints

### Product Operations
- Product CRUD operations
- Product search and filtering
- Product categorization
- Product analytics

### Checkout Management
- Cart operations
- Checkout process initiation
- Order creation and management
- Payment processing integration

### Delivery Operations
- Digital product delivery
- Physical product fulfillment
- Delivery status tracking
- Customer notifications

### Partner Operations
- Co-production management
- Partner product integration
- Revenue sharing calculations
- Partner analytics

## Product Types

### Digital Products
- Software downloads
- Digital courses
- E-books and documents
- Media files and content

### Physical Products
- Merchandise and branded items
- Books and printed materials
- Hardware and equipment
- Custom manufactured products

### Service Products
- Consulting services
- Support packages
- Training programs
- Subscription services

## Checkout Flow

### Cart Management
- Product selection and configuration
- Quantity and variant management
- Price calculation and discounts
- Tax and shipping calculation

### Payment Processing
- Multiple payment gateway support
- Secure payment handling
- Payment method validation
- Transaction verification

### Order Fulfillment
- Order confirmation and receipt
- Inventory allocation
- Delivery scheduling
- Customer communication

## Event Processing

### Order Events
- Order creation and updates
- Payment confirmation events
- Fulfillment status changes
- Delivery confirmations

### Product Events
- Product view and interaction tracking
- Purchase behavior analysis
- Inventory level monitoring
- Performance metrics collection

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/queues` - Order processing queues
- `fastify` - Web framework

### Development Dependencies
- `vitest` - Testing framework
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Integration Points

### With Other Services
- **Payments API**: Payment processing and transactions
- **Hermes API**: Email notifications and campaigns
- **CRM**: Customer data and order history
- **Funnels API**: Product promotion funnels

### External Integrations
- Payment gateways (Stripe, PayPal, etc.)
- Shipping providers (FedEx, UPS, etc.)
- Inventory management systems
- Partner APIs and platforms

## Security Considerations

### Data Protection
- Customer data encryption
- PCI compliance for payments
- Secure order processing
- Data retention policies

### Access Control
- Role-based product access
- Partner permission management
- Customer account security
- Admin operation auditing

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

2. Set up environment variables (ensure payment and shipping credentials are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Performance Optimization

### Caching Strategy
- Product catalog caching
- Price calculation caching
- Inventory status caching
- Customer session caching

### Database Optimization
- Indexed product searches
- Optimized query performance
- Connection pooling
- Read replica usage

## Analytics and Reporting

### Product Analytics
- Product performance metrics
- Sales analytics and trends
- Customer behavior analysis
- Inventory optimization insights

### Business Intelligence
- Revenue reporting
- Partner performance tracking
- Customer lifetime value
- Market analysis

## Related Services

- **Payments API**: Transaction processing
- **Hermes API**: Email communications
- **CRM**: Customer relationship management
- **Funnels API**: Product marketing funnels

## Architecture Notes

- Event-driven architecture for order processing
- Queue-based system for scalable fulfillment
- Multi-tenant product catalog support
- Partner integration framework
