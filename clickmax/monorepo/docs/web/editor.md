# Editor Web - Visual Content Editor

## Overview

Editor Web is a sophisticated visual content editor that enables users to create and modify web pages, landing pages, and marketing content with a drag-and-drop interface, powered by GrapesJS technology.

## Application Details

- **Package Name**: `@clickmax/editor-web`
- **Port**: Configurable via environment
- **Type**: Frontend Web Application
- **Technology Stack**: GrapesJS, TypeScript, Vite, Sass, Babel
- **Deployment**: Static hosting

## Core Responsibilities

### 1. Visual Page Building
- Drag-and-drop page construction
- Component-based design system
- Real-time preview and editing
- Responsive design tools

### 2. Content Management
- Rich text editing
- Media asset management
- Template library
- Version control and history

### 3. Design System Integration
- Pre-built component library
- Custom styling tools
- Theme and brand management
- CSS customization

### 4. Asset Management
- Image and media upload
- Asset optimization
- CDN integration
- File organization

## Technology Stack

### Core Technologies
- **GrapesJS**: Visual web page builder
- **TypeScript**: Type-safe development
- **Vite**: Modern build tool
- **Sass**: Advanced CSS preprocessing
- **Babel**: JavaScript transpilation

### GrapesJS Ecosystem
- **@grapesjs/react**: React integration
- **grapesjs-parser-postcss**: CSS parsing
- **grapesjs-plugin-forms**: Form components
- **Custom plugins**: Clickmax-specific functionality

### Build Pipeline
- **Concurrent processes**: Vite, Babel, and Sass
- **Asset optimization**: Image and script compression
- **Hot reloading**: Development efficiency

## Module Structure

```
src/
├── components/        # Editor UI components
├── plugins/          # GrapesJS plugin integrations
├── assets/           # Static assets and media
│   ├── scripts/      # JavaScript/TypeScript files
│   └── styles/       # Sass stylesheets
├── public/           # Public assets
│   └── scripts-generated/  # Built assets
└── dist/             # Production build output
    └── scripts-generated/  # Production assets
```

## Key Features

### Visual Editor
- WYSIWYG page building
- Component drag-and-drop
- Real-time preview
- Multi-device preview (desktop, tablet, mobile)

### Component Library
- Pre-built marketing components
- Custom component creation
- Component templating
- Reusable component blocks

### Advanced Styling
- CSS grid and flexbox support
- Custom CSS injection
- Theme customization
- Brand consistency tools

### Asset Management
- Media library integration
- Image editing tools
- Asset optimization
- Version management

## Configuration

### Scripts
```json
{
  "dev:sass": "sass --watch assets/styles/main.scss public/scripts-generated/main.css --style compressed --no-source-map",
  "dev:babel": "babel assets/scripts --extensions .ts,.js --minified --presets=@babel/preset-typescript,@babel/preset-env --out-file public/scripts-generated/main.js --no-comments --source-type=script --watch",
  "dev:vite": "vite",
  "dev": "concurrently \"pnpm run dev:vite\" \"pnpm run dev:babel\" \"pnpm run dev:sass\"",
  "build:sass": "sass assets/styles/main.scss dist/scripts-generated/main.css --style compressed --no-source-map",
  "build:babel": "babel assets/scripts --extensions .ts,.js --minified --presets=@babel/preset-typescript,@babel/preset-env --out-file dist/scripts-generated/main.js --no-comments --source-type=script",
  "build": "vite build && pnpm build:babel && pnpm build:sass",
  "start": "vite preview",
  "test-types": "tsc --noEmit"
}
```

### Build Process
The application uses a sophisticated build process with three concurrent workflows:

1. **Vite**: Handles the main application bundling
2. **Babel**: Processes TypeScript/JavaScript for legacy compatibility
3. **Sass**: Compiles stylesheets with advanced features

## Development Workflow

### Local Development
```bash
# Install dependencies
pnpm install

# Start development server (runs all processes)
pnpm dev

# Individual processes (for debugging)
pnpm dev:vite    # Main app
pnpm dev:babel   # Scripts
pnpm dev:sass    # Styles
```

### Asset Generation
- **Development**: Assets generated to `public/scripts-generated/`
- **Production**: Assets built to `dist/scripts-generated/`
- **Optimization**: Compressed and minified outputs

## GrapesJS Integration

### Core Plugins
- **Forms Plugin**: Advanced form building
- **PostCSS Parser**: Modern CSS support
- **React Integration**: Seamless React component integration

### Custom Extensions
- Clickmax component library
- Brand-specific styling tools
- Advanced layout components
- Marketing-focused widgets

### Editor Configuration
- Custom component definitions
- Styling panel customizations
- Toolbar modifications
- Plugin integrations

## Component Architecture

### Base Components
- Text blocks and typography
- Images and media
- Buttons and CTAs
- Forms and inputs

### Layout Components
- Sections and containers
- Grid systems
- Navigation elements
- Headers and footers

### Marketing Components
- Landing page blocks
- Testimonial sections
- Pricing tables
- Call-to-action blocks

## API Integration

### Editor API
- Page saving and loading
- Asset management
- Template operations
- Version control

### Asset API
- Media upload and management
- Image optimization
- CDN integration
- File organization

## Performance Optimization

### Build Optimization
- Code splitting and lazy loading
- Asset compression
- Tree shaking
- Bundle analysis

### Runtime Performance
- Efficient DOM manipulation
- Optimized rendering
- Caching strategies
- Lazy component loading

## Testing

```bash
# Type checking
pnpm test-types

# Component testing
pnpm test

# Visual regression testing
pnpm test:visual
```

## Deployment

### Static Deployment
- Built as static assets
- CDN-friendly distribution
- Environment-specific configurations
- Automated deployment pipeline

### Asset Management
- Optimized asset delivery
- Progressive loading
- Caching strategies
- Performance monitoring

## Security Considerations

### Content Security
- XSS prevention in user content
- Safe HTML sanitization
- Asset validation
- Content filtering

### Data Protection
- Secure asset uploads
- User content privacy
- Version control security
- Access control

## Related Services

- **Editor API**: Backend for editor operations
- **Asset Management**: File and media services
- **Temis**: Project integration
- **Funnels API**: Page integration with funnels

## Advanced Features

### Responsive Design
- Mobile-first approach
- Breakpoint management
- Device-specific layouts
- Touch-friendly interface

### Accessibility
- WCAG compliance tools
- Screen reader support
- Keyboard navigation
- Color contrast validation

### Collaboration
- Multi-user editing (planned)
- Comment and review system
- Change tracking
- Permission management
