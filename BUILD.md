# MathSquare Trainer Build System

## Quick Start

```bash
# Development build
npm run build

# Production build  
npm run build:prod

# Serve built files
npm run serve
```

## Build Commands

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Create development build |
| `npm run build:prod` | Create optimized production build |
| `npm run serve` | Serve built files from dist/ |
| `npm run clean` | Clean dist directory |

## Build Process

The build system performs the following steps:

1. **JavaScript Bundling**: Combines all modules into a single file
   - Removes ES6 export statements for browser compatibility
   - Maintains module order for proper initialization
   - Adds build information header

2. **HTML Processing**: 
   - Replaces individual script tags with bundled version
   - Adds PWA manifest links
   - Includes preload hints for production

3. **CSS Optimization**:
   - Removes comments and optimizes whitespace in production
   - Maintains full CSS for development builds

4. **PWA Assets**:
   - Generates manifest.json for mobile installation
   - Creates service worker for offline functionality
   - Placeholder icon generation

## File Structure After Build

```
dist/
├── index.html              # Optimized HTML
├── app.bundle.js          # Bundled JavaScript (dev)
├── app.min.js             # Minified JavaScript (prod)
├── style.css              # CSS (dev)
├── style.min.css          # Minified CSS (prod)
├── manifest.json          # PWA manifest
├── sw.js                  # Service worker
├── icon.svg               # App icon (SVG)
└── README.md              # Build documentation
```

## Mobile Optimization Features

- **No Native Keyboard**: Custom number pad prevents iOS keyboard popup
- **Touch-Optimized**: 48px minimum touch targets
- **Fullscreen PWA**: Optimized for iPhone SE (375x667px)
- **Offline Ready**: Service worker for offline functionality
- **Fast Loading**: Bundled assets and preload hints

## Deployment

1. Run production build: `npm run build:prod`
2. Upload `dist/` contents to your web server
3. Ensure HTTPS for full PWA functionality
4. Test on mobile devices

## Development

For development, use `npm run dev` to start the development server with live files, or `npm run build && npm run serve` to test the bundled version.

The modular architecture allows for easy extension:
- Add new game modes in `modes/GameModes.js`
- Extend UI components in `ui/` directory
- Add new scoring systems in `scoring/` directory