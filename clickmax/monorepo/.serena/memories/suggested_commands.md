# Clickmax Monorepo - Essential Commands

## Initial Setup
```bash
# Install dependencies
pnpm install

# Download environment variables (requires dotenv.org login)
pnpm denv pull

# Start dependent services (PostgreSQL, Redis, ClickHouse, etc.)
pnpm dep-up

# Build the entire project
pnpm build

# Deploy database migrations
pnpm -r db-deploy

# Start all services in development mode
pnpm dev
```

## Development Commands
```bash
# Run specific service in development
pnpm -F @clickmax/crm dev
pnpm -F @clickmax/admin-web dev

# Run only backend services
pnpm start-back

# Run only frontend applications (with staging APIs)
pnpm dev-web

# Start all services in production mode
pnpm start
```

## Code Quality
```bash
# Format code with Biome
pnpm format

# Lint code
pnpm lint

# Fix linting issues automatically
pnpm lint-fix

# Check types across all packages
pnpm test-types
```

## Testing
```bash
# Run all tests
pnpm test

# Run tests for specific package
pnpm -F @clickmax/crm test

# Run tests in development mode (with file watching)
pnpm -F @clickmax/crm test-dev
```

## Database Operations
```bash
# Generate Prisma types
pnpm -r db-generate

# Deploy migrations to all databases
pnpm -r db-deploy

# Reset database (WARNING: deletes all data)
pnpm -r db-reset

# Create new migration
pnpm -F @clickmax/models db-migrate
```

## Dependency Management
```bash
# Start dependent services
pnpm dep-up

# Stop dependent services
pnpm dep-down

# Stop and remove all data (WARNING: destructive)
pnpm dep-down -v

# View logs from dependent services
pnpm dep-logs

# Follow logs in real-time
pnpm dep-logs -f
```

## Environment Management
```bash
# Login to dotenv.org
pnpm denv login

# Pull latest environment variables
pnpm denv pull

# List available environment keys
pnpm denv keys
```

## Package Management
```bash
# Clean node_modules across all packages
pnpm clean

# Update all dependencies
pnpm dep-up
```