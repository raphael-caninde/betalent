# Clickmax Monorepo - Project Overview

## Project Purpose
Clickmax is a comprehensive all-in-one digital marketing platform built as a TypeScript monorepo providing:

- Sales page and checkout creation
- Lead and customer relationship management (CRM)
- Affiliate program management
- Multi-channel messaging automation (WhatsApp, Telegram, Email)
- Payment processing
- Sales funnel and workflow automation
- Visual page/content builder
- Event tracking and analytics

## Core Architecture Principles
1. **100% Type Safety**: Types defined once, used everywhere across network boundaries
2. **Domain-Driven Design**: Clear separation into business domains
3. **Plugin Architecture**: Everything is a composable plugin
4. **Single Source of Truth**: Each type/schema defined exactly once
5. **Compile-Time Guarantees**: TypeScript compiler ensures correctness

## Business Domains
- **api**: Core platform services, user management, authentication
- **crm**: Customer relationship management
- **hermes**: Multi-channel messaging (WhatsApp, Telegram, Email)
- **products**: Product catalog, offers
- **payments**: Payment processing
- **affiliates**: Affiliate program
- **editor**: Visual page builder
- **flows**: Workflow automation
- **funnels**: Sales funnel management
- **events**: Event tracking

## Technology Stack
- **Language**: TypeScript (100% of codebase)
- **Backend**: Fastify, Kysely, Prisma, PostgreSQL, Redis, BullMQ
- **Frontend**: React, Vite/Next.js, TanStack Router/Query
- **Database**: Multi-schema PostgreSQL (one schema per domain)
- **Infrastructure**: pnpm workspaces, Turborepo, Docker, Kubernetes
- **Type Flow**: Prisma Schema → Kysely Types → TypeBox Schemas → OpenAPI → TypeScript SDK → Frontend