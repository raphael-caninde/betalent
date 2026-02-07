# Editor API - Content Editor Backend Service

## Overview

Editor API provides backend services for the visual content editor, including AI-powered content generation, asset management, asset associations, content versioning, and page management functionality.

## Service Details

- **Package Name**: `@clickmax/editor-api`
- **Port**: Configurable via environment
- **Type**: Backend API Service
- **Technology Stack**: Node.js, Fastify, TypeScript

## Core Responsibilities

### 1. AI-Powered Content Generation
- AI content suggestions and generation
- Smart content optimization
- Automated content enhancement
- Content analysis and recommendations

### 2. Asset Management
- Image and media asset storage
- Asset optimization and processing
- Asset metadata management
- CDN integration and delivery

### 3. Asset Association Management
- Asset-content relationships
- Dynamic asset linking
- Asset usage tracking
- Asset dependency management

### 4. Content Version Control
- Content versioning and history
- Version comparison and rollback
- Change tracking and attribution
- Collaborative editing support

### 5. Page Management
- Page creation and configuration
- Page template management
- Page publishing workflows
- Page performance optimization

## Module Structure

```
src/
├── ai/                   # AI content generation services
├── asset/               # Asset management operations
├── asset-association/   # Asset relationship management
├── content-version/     # Version control functionality
├── pages/               # Page management operations
├── entrypoint.ts        # Application entry point
├── index.ts             # Main app configuration
└── plugin.ts            # Fastify plugin configuration
```

## Key Features

### AI Content Generation
- GPT-powered content suggestions
- Content optimization recommendations
- Automated image alt-text generation
- SEO content optimization

### Advanced Asset Management
- Multi-format asset support
- Automatic image optimization
- Responsive image generation
- Asset performance monitoring

### Version Control System
- Git-like versioning for content
- Branch and merge workflows
- Collaborative editing features
- Conflict resolution tools

### Performance Optimization
- Content delivery optimization
- Lazy loading implementation
- Image compression and WebP conversion
- Caching strategies

## Configuration

### Environment Variables
Editor API requires environment variables for:
- Database connections
- AI service API keys (OpenAI, etc.)
- CDN and storage configurations
- Asset processing settings

### Scripts
```json
{
  "build": "tsc",
  "dev": "tsx --watch src/entrypoint.ts | pino-pretty",
  "prestart": "pnpm models-migrate",
  "start": "node --enable-source-maps dist/entrypoint.js | clickmax-sentry Editor Api",
  "test": "vitest run --coverage",
  "test-dev": "bash scripts/test.sh",
  "test-types": "tsc --noEmit"
}
```

## API Endpoints

### Content Management
- Content CRUD operations
- Content versioning
- Content publishing
- Content optimization

### Asset Operations
- Asset upload and processing
- Asset metadata management
- Asset association operations
- Asset delivery optimization

### AI Services
- Content generation requests
- Content optimization suggestions
- Image analysis and tagging
- SEO recommendations

### Page Management
- Page creation and editing
- Template management
- Publishing workflows
- Performance analytics

## AI Integration

### Content Generation
- OpenAI GPT integration
- Content prompt engineering
- Response filtering and validation
- Content quality scoring

### Image Processing
- AI-powered image optimization
- Automatic image tagging
- Content-aware cropping
- Format conversion and compression

### SEO Optimization
- Automated meta tag generation
- Content structure analysis
- Keyword optimization suggestions
- Performance recommendations

## Asset Processing Pipeline

### Upload Processing
- File validation and security scanning
- Format conversion and optimization
- Metadata extraction and storage
- CDN distribution

### Dynamic Processing
- On-demand image resizing
- Format optimization (WebP, AVIF)
- Quality adjustment
- Responsive variants generation

## Dependencies

### Core Dependencies
- `@clickmax/api-utils` - Shared API utilities
- `@clickmax/envs` - Environment management
- `@clickmax/models` - Database models
- `@clickmax/storage` - Asset storage utilities
- `fastify` - Web framework
- AI service SDKs (OpenAI, etc.)

### Development Dependencies
- `vitest` - Testing framework with coverage
- `tsx` - TypeScript execution
- `pino-pretty` - Logging

## Integration Points

### With Other Services
- **Editor Web**: Frontend editor interface
- **Temis**: Project and page associations
- **Funnels API**: Funnel page integration
- **CDN Services**: Asset delivery

### External Integrations
- AI content generation services
- Image processing services
- CDN providers
- Storage services

## Security Considerations

### Asset Security
- File type validation
- Malware scanning
- Access control and permissions
- Secure upload endpoints

### Content Security
- XSS prevention in user content
- Content sanitization
- Version control security
- Access audit trails

## Testing

```bash
# Run tests with coverage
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

2. Set up environment variables (ensure AI service keys and storage credentials are configured)

3. Start in development mode:
   ```bash
   pnpm dev
   ```

## Performance Optimization

### Caching Strategy
- Content caching
- Asset caching
- AI response caching
- Version data caching

### Asset Optimization
- Automatic image compression
- Format conversion
- CDN distribution
- Lazy loading support

## Related Services

- **Editor Web**: Frontend visual editor
- **Temis**: Project management integration
- **Funnels API**: Funnel page content
- **Storage Services**: Asset storage and delivery

## Architecture Notes

- Microservice architecture for scalable content processing
- Queue-based asset processing for performance
- AI service integration for enhanced content creation
- Version control system for collaborative editing
- CDN integration for optimal content delivery
