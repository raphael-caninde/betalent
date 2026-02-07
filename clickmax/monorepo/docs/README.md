# Clickmax Monorepo Documentation

Welcome to the Clickmax platform documentation. This directory contains comprehensive documentation for all services and applications within the monorepo.

## Quick Navigation

- [📋 Team Onboarding Manual](../TEAM_ONBOARDING_MANUAL.md) - Complete guide for new team members
- [🖥️ Backend Services](#backend-services) - API servers and workers
- [🌐 Web Applications](#web-applications) - Frontend applications
- [🏗️ Infrastructure](#infrastructure) - Shared libraries and tools

---

## Backend Services

### API Services

| Service | Description | Documentation |
|---------|-------------|---------------|
| **Temis** | Projects Management API | [📖 View Docs](servers/temis.md) |
| **Funnels API** | Funnel Management Service | [📖 View Docs](servers/funnels-api.md) |
| **Payments API** | Payment Processing Service | [📖 View Docs](servers/payments-api.md) |
| **Flows API** | Marketing Automation Service | [📖 View Docs](servers/flows-api.md) |
| **Hermes API** | Email/Communication Service | [📖 View Docs](servers/hermes-api.md) |
| **Affiliates API** | Affiliate Program Management | [📖 View Docs](servers/affiliates-api.md) |
| **Products API** | Product Catalog Management | [📖 View Docs](servers/products-api.md) |
| **CRM API** | Customer Relationship Management | [📖 View Docs](servers/crm.md) |
| **Admin API** | Administrative Functions | [📖 View Docs](servers/admin.md) |
| **Editor API** | Content Editor Backend | [📖 View Docs](servers/editor.md) |

### Worker Services

| Service | Description | Status |
|---------|-------------|---------|
| **Flows Worker** | Asynchronous flow execution | [📖 View Docs](servers/flows-worker.md) |
| **Hermes Worker** | Email sending worker | [📖 View Docs](servers/hermes-worker.md) |
| **Payments Worker** | Payment processing worker | [📖 View Docs](servers/payments-worker.md) |

### Proxy Services

| Service | Description | Status |
|---------|-------------|---------|
| **Payments IoPay Proxy** | Payment gateway proxy | [📖 View Docs](servers/payments-iopay-proxy.md) |

---

## Web Applications

### User-Facing Applications

| Application | Description | Documentation |
|-------------|-------------|---------------|
| **Admin Web** | Administrative Dashboard | [📖 View Docs](web/admin.md) |
| **Editor Web** | Visual Content Editor | [📖 View Docs](web/editor.md) |
| **Payments Web** | Payment Management Interface | [📖 View Docs](web/payments.md) |
| **User Web** | End-User Application | [📋 Coming Soon](web/user.md) |
| **Funnels Web** | Funnel Builder Interface | [📋 Coming Soon](web/funnels.md) |
| **Flows Web** | Flow Builder Interface | [📋 Coming Soon](web/flows.md) |
| **Delivery Web** | Content Delivery Interface | [📋 Coming Soon](web/delivery.md) |

---

## Infrastructure

### Shared Libraries

| Library | Purpose | Location |
|---------|---------|----------|
| **API Utils** | Common API utilities | `libs/api-utils/` |
| **Auth** | Authentication/authorization | `libs/auth/` |
| **ClickHouse** | Analytics database utilities | `libs/clickhouse/` |
| **Constants** | Shared constants | `libs/constants/` |
| **Envs** | Environment management | `libs/envs/` |
| **Queues** | Queue management (BullMQ) | `libs/queues/` |
| **Sentry** | Error tracking | `libs/sentry/` |
| **Storage** | File storage utilities | `libs/storage/` |
| **TSConfig** | TypeScript configurations | `libs/tsconfig/` |

### Data Models

| Component | Purpose | Location |
|-----------|---------|----------|
| **Models** | Database schemas and types | `models/` |
| **Base** | Base configurations | `base/` |
| **Events** | Event schemas | `events/` |
| **Aliases** | Module aliases | `aliases/` |

### Development Tools

| Tool | Purpose | Location |
|------|---------|----------|
| **Design System** | UI components and styles | `design/` |
| **SDK** | Client SDKs | `sdk/` |
| **Packages** | Utility packages | `packages/` |
| **Infrastructure** | Deployment configs | `infra/` |

---

## Service Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Clickmax Platform                        │
├─────────────────┬─────────────────┬─────────────────────────┤
│   Web Apps      │   API Services  │      Workers            │
├─────────────────┼─────────────────┼─────────────────────────┤
│ • admin         │ • temis         │ • flows-worker         │
│ • editor        │ • funnels-api   │ • hermes-worker        │
│ • payments      │ • payments-api  │ • payments-worker      │
│ • user          │ • flows-api     │                        │
│ • funnels       │ • hermes-api    │                        │
│ • flows         │ • affiliates    │                        │
│ • delivery      │ • products      │                        │
│                 │ • crm           │                        │
│                 │ • admin         │                        │
└─────────────────┴─────────────────┴─────────────────────────┘
```

### Data Flow

```
Web Apps ──HTTP──> API Services ──Queue──> Workers
    │                    │                    │
    │                    │                    │
    └────── Auth ────────┼─── Database ───────┘
                         │
                    Shared Libraries
```

---

## Development Workflow

### 1. Setup
- Follow the [Team Onboarding Manual](../TEAM_ONBOARDING_MANUAL.md)
- Install dependencies: `pnpm install`
- Configure environment: `pnpm denv pull`
- Start services: `pnpm dep-up`

### 2. Development
```bash
# Start all services
pnpm dev

# Start only web apps
pnpm dev-web

# Start only backend services
pnpm start-back
```

### 3. Testing
```bash
# Run all tests
pnpm test

# Type checking
pnpm test-types

# Linting
pnpm lint
```

### 4. Building
```bash
# Build everything
pnpm build

# Build specific service
pnpm --filter=@clickmax/service-name build
```

---

## Documentation Guidelines

### For Service Documentation

Each service documentation should include:
- **Overview**: Purpose and responsibilities
- **Service Details**: Technical specifications
- **API Endpoints**: Available routes and operations
- **Data Models**: Schemas and types
- **Configuration**: Environment and setup
- **Dependencies**: Internal and external dependencies
- **Testing**: How to test the service
- **Related Services**: Integration points

### For Web App Documentation

Each web app documentation should include:
- **Overview**: Purpose and user experience
- **Application Details**: Technical specifications
- **Key Features**: Main functionality
- **Technology Stack**: Frameworks and tools
- **Application Structure**: File organization
- **Development**: How to develop locally
- **Deployment**: Build and deployment process
- **Related Services**: Backend integrations

---

## Contributing to Documentation

### Adding New Documentation

1. Create a new file in the appropriate directory:
   - `docs/servers/` for backend services
   - `docs/web/` for web applications

2. Use the existing templates and follow the established structure

3. Update this README.md to include the new documentation

4. Submit a pull request with your changes

### Updating Existing Documentation

1. Make changes to the relevant documentation file
2. Ensure accuracy and completeness
3. Update cross-references if needed
4. Submit a pull request

---

## Support and Resources

### Getting Help

- **Slack/Teams**: Development channels
- **GitHub Issues**: Bug reports and feature requests
- **Team Onboarding Manual**: Comprehensive setup guide
- **Code Reviews**: Learn from pull request feedback

### External Documentation

- [TypeBox Documentation](https://github.com/sinclairzx81/typebox)
- [Fastify Documentation](https://www.fastify.io/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Vite Documentation](https://vitejs.dev/)
- [pnpm Documentation](https://pnpm.io/)
- [Turbo Documentation](https://turbo.build/)

---

## Roadmap

### Planned Documentation

- [ ] Complete all server documentation
- [ ] Complete all web app documentation
- [ ] Add architecture diagrams
- [ ] Create API reference documentation
- [ ] Add troubleshooting guides
- [ ] Create deployment guides
- [ ] Add security documentation

### Improvements

- [ ] Interactive API documentation
- [ ] Video tutorials for complex setups
- [ ] Architecture decision records (ADRs)
- [ ] Performance optimization guides
- [ ] Monitoring and alerting guides

---

*Last updated: July 2, 2025*
