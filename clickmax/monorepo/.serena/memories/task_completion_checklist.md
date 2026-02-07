# Task Completion Checklist

## Before Completing Any Task

### 1. Code Quality Checks
```bash
# Fix any linting issues
pnpm lint-fix

# Ensure types are correct
pnpm test-types

# Format code properly
pnpm format
```

### 2. Testing (if applicable)
```bash
# Run tests for the affected package
pnpm -F @clickmax/<package> test

# Run tests in development mode for debugging
pnpm -F @clickmax/<package> test-dev
```

### 3. Database Operations (if models changed)
```bash
# Generate new types after Prisma schema changes
pnpm -r db-generate

# Deploy migrations if created
pnpm -r db-deploy

# Verify database is in correct state
pnpm -F @clickmax/models db-reset  # Only in development!
```

### 4. Build Verification
```bash
# Ensure project builds successfully
pnpm build

# For specific service
pnpm -F @clickmax/<package> build
```

### 5. Development Server Check
```bash
# Start the service to ensure it runs
pnpm -F @clickmax/<package> dev

# For full system check
pnpm dev
```

## After Making Changes

### Backend Service Changes
1. Run `pnpm lint-fix` and `pnpm test-types`
2. Test the specific service: `pnpm -F @clickmax/<service> test`
3. Verify the service starts: `pnpm -F @clickmax/<service> dev`
4. If OpenAPI schema changed, generate new SDK

### Frontend Changes
1. Run `pnpm lint-fix` and `pnpm test-types`
2. Verify the app builds: `pnpm -F @clickmax/<app>-web build`
3. Test in development: `pnpm -F @clickmax/<app>-web dev`

### Database Model Changes
1. Generate types: `pnpm -r db-generate`
2. Create migration: `pnpm -F @clickmax/models db-migrate`
3. Deploy migration: `pnpm -r db-deploy`
4. Regenerate SDKs if schemas changed
5. Update affected services and test them

### Shared Library Changes
1. Build the library: `pnpm -F @clickmax/<lib> build`
2. Run tests: `pnpm -F @clickmax/<lib> test`
3. Test dependent packages that use the library
4. Run full system test: `pnpm test`

## Git Workflow

### Branch Naming
- Format: `<github-username>/<description>`
- Example: `arthurfiorette/fix-button-color`

### Pull Request
- Title format: `<description> <LINEAR-ID>`
- Example: "Fix user authentication flow CXD-123"
- Ensure all checks pass before requesting review

## Never Commit
- Environment files (`.env`)
- Generated files (unless specified in git)
- `node_modules` or build artifacts
- Temporary or debug files