#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Build configuration
const config = {
  production: process.argv.includes('--production'),
  sourceDir: '.',
  distDir: 'dist',
  modules: [
    'core/Storage.js',
    'core/GameState.js',
    'utils/MathUtils.js',
    'scoring/WeightSystem.js',
    'scoring/Statistics.js',
    'modes/generators/SquareQuestionGenerator.js',
    'modes/generators/PrimeQuestionGenerator.js',
    'modes/generators/DivisorQuestionGenerator.js',
    'modes/GameModes.js',
    'ui/UIManager.js',
    'ui/FeedbackSystem.js',
    'ui/NumberPad.js',
    'ui/OverlayManager.js',
    'ui/MainMenu.js',
    'app.js'
  ],
  staticFiles: [
    'index.html',
    'style.css',
    'data.json'
  ]
};

console.log('🚀 Building MathSquare Trainer...');
console.log(`📦 Mode: ${config.production ? 'PRODUCTION' : 'DEVELOPMENT'}`);

// Create dist directory
if (!fs.existsSync(config.distDir)) {
  fs.mkdirSync(config.distDir, { recursive: true });
  console.log('📁 Created dist directory');
}

// Bundle JavaScript modules
function bundleJS() {
  console.log('📦 Bundling JavaScript modules...');
  
  let bundledJS = '';
  
  // Add banner comment
  bundledJS += `/*!\n * MathSquare Trainer v2.0.0 - Mobile Optimized\n * Built: ${new Date().toISOString()}\n * Mode: ${config.production ? 'Production' : 'Development'}\n */\n\n`;
  
  // Bundle all modules in order
  config.modules.forEach((module, index) => {
    const modulePath = path.join(config.sourceDir, module);
    
    if (fs.existsSync(modulePath)) {
      const moduleContent = fs.readFileSync(modulePath, 'utf8');
      
      // Remove export statements for browser compatibility
      const cleanContent = moduleContent
        .replace(/\/\/ Export for module usage[\s\S]*?module\.exports[^}]*}/, '')
        .replace(/if \(typeof module[^}]*}\s*$/, '');
      
      bundledJS += `// === ${module} ===\n`;
      bundledJS += cleanContent;
      bundledJS += '\n\n';
      
      console.log(`  ✅ ${module}`);
    } else {
      console.log(`  ❌ ${module} (not found)`);
    }
  });
  
  // Write bundled file
  const bundlePath = path.join(config.distDir, 'app.bundle.js');
  fs.writeFileSync(bundlePath, bundledJS);
  console.log(`📦 Bundle created: ${bundlePath} (${(bundledJS.length / 1024).toFixed(1)}KB)`);
  
  return bundlePath;
}

// Process HTML
function processHTML() {
  console.log('📝 Processing HTML...');
  
  const htmlPath = path.join(config.sourceDir, 'index.html');
  let htmlContent = fs.readFileSync(htmlPath, 'utf8');
  
  // Replace individual script tags with bundled version
  const scriptPattern = /<!-- Core modules -->[\s\S]*?<!-- Main application -->\s*<script src="app\.js"><\/script>/g;
  const scriptFile = config.production ? 'app.bundle.js' : 'app.bundle.js'; // Always use bundle for now
  const newScript = `  <!-- Bundled application -->
  <script src="${scriptFile}"></script>`;
  
  htmlContent = htmlContent.replace(scriptPattern, newScript);
  
  // Add mobile optimizations
  if (config.production) {
    // Add preload hints
    const preloadHints = `  <link rel="preload" href="${scriptFile}" as="script">
  <link rel="preload" href="style.min.css" as="style">`;
    
    htmlContent = htmlContent.replace(
      '<link rel="stylesheet" href="style.css">',
      `<link rel="stylesheet" href="style.min.css">\n${preloadHints}`
    );
  } else {
    htmlContent = htmlContent.replace(
      '<link rel="stylesheet" href="style.css">',
      '<link rel="stylesheet" href="style.css">'
    );
  }
  
  // Add PWA manifest and service worker
  const pwaManifest = `  <link rel="manifest" href="manifest.json">
  <link rel="apple-touch-icon" href="icon-192.png">
  <meta name="theme-color" content="#6c7ef0">`;
  
  htmlContent = htmlContent.replace(
    '<title>Quadratzahlen Trainer</title>',
    `<title>Quadratzahlen Trainer</title>\n${pwaManifest}`
  );
  
  const distHTMLPath = path.join(config.distDir, 'index.html');
  fs.writeFileSync(distHTMLPath, htmlContent);
  console.log(`📝 HTML processed: ${distHTMLPath}`);
}

// Copy and process CSS
function processCSS() {
  console.log('🎨 Processing CSS...');
  
  const cssPath = path.join(config.sourceDir, 'style.css');
  let cssContent = fs.readFileSync(cssPath, 'utf8');
  
  if (config.production) {
    // Basic CSS optimization
    cssContent = cssContent
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove comments
      .replace(/\s+/g, ' ') // Collapse whitespace
      .replace(/;\s*}/g, '}') // Remove last semicolon in blocks
      .trim();
  }
  
  const distCSSPath = path.join(config.distDir, config.production ? 'style.min.css' : 'style.css');
  fs.writeFileSync(distCSSPath, cssContent);
  console.log(`🎨 CSS processed: ${distCSSPath} (${(cssContent.length / 1024).toFixed(1)}KB)`);
}

// Create PWA manifest
function createPWAManifest() {
  console.log('📱 Creating PWA manifest...');
  
  const manifest = {
    name: "MathSquare Trainer",
    short_name: "MathSquare",
    description: "Mobile-optimized math trainer for square numbers",
    start_url: "/",
    display: "fullscreen",
    orientation: "portrait",
    theme_color: "#6c7ef0",
    background_color: "#ffffff",
    categories: ["education", "games"],
    icons: [
      {
        src: "icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable"
      },
      {
        src: "icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable"
      }
    ]
  };
  
  const manifestPath = path.join(config.distDir, 'manifest.json');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
  console.log(`📱 PWA manifest created: ${manifestPath}`);
}

// Create simple icons
function createIcons() {
  console.log('🎨 Creating placeholder icons...');
  
  // Create simple SVG icons that can be converted to PNG
  const iconSVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192">
  <rect width="192" height="192" rx="32" fill="#6c7ef0"/>
  <text x="96" y="110" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="64" font-weight="bold">🎯</text>
  <text x="96" y="140" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="20">x²</text>
</svg>`;
  
  fs.writeFileSync(path.join(config.distDir, 'icon.svg'), iconSVG);
  console.log('🎨 SVG icon created (convert to PNG manually if needed)');
}

// Copy other static files
function copyStaticFiles() {
  console.log('📁 Copying static files...');
  
  config.staticFiles.forEach(file => {
    if (file === 'index.html' || file === 'style.css') return; // Already processed
    
    const srcPath = path.join(config.sourceDir, file);
    const distPath = path.join(config.distDir, file);
    
    if (fs.existsSync(srcPath)) {
      fs.copyFileSync(srcPath, distPath);
      console.log(`  ✅ ${file}`);
    }
  });
}

// Create service worker for PWA
function createServiceWorker() {
  console.log('⚙️ Creating service worker...');
  
  const swContent = `
// MathSquare Trainer Service Worker
const CACHE_NAME = 'mathsquare-v2.0.0';
const urlsToCache = [
  '/',
  '/index.html',
  '/${config.production ? 'style.min.css' : 'style.css'}',
  '/${config.production ? 'app.min.js' : 'app.bundle.js'}',
  '/manifest.json',
  '/data.json'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
  );
});

self.addEventListener('fetch', event => {
  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) {
          return response;
        }
        return fetch(event.request);
      }
    )
  );
});
`;
  
  const swPath = path.join(config.distDir, 'sw.js');
  fs.writeFileSync(swPath, swContent.trim());
  console.log(`⚙️ Service worker created: ${swPath}`);
}

// Create README for dist
function createDistReadme() {
  const readme = `# MathSquare Trainer - Distribution Build

This directory contains the built and optimized version of MathSquare Trainer.

## Files:
- \`index.html\` - Main HTML file with optimized script loading
- \`app.bundle.js\` / \`app.min.js\` - Bundled and ${config.production ? 'minified ' : ''}JavaScript
- \`style.css\` / \`style.min.css\` - ${config.production ? 'Minified ' : ''}CSS styles
- \`manifest.json\` - PWA manifest for mobile installation
- \`sw.js\` - Service worker for offline functionality

## Features:
- 📱 Mobile-optimized for iPhone SE and similar devices
- 🎯 Custom number pad (no native keyboard)
- 📊 Advanced statistics and progress tracking
- 🎮 Multiple game modes with adaptive difficulty
- 🚀 PWA-ready for installation on mobile devices

## Deploy:
Upload all files to your web server and access via HTTPS for full PWA functionality.

Built: ${new Date().toISOString()}
Mode: ${config.production ? 'Production' : 'Development'}
`;
  
  fs.writeFileSync(path.join(config.distDir, 'README.md'), readme);
}

// Main build function
async function build() {
  try {
    // Clean previous build
    console.log('🧹 Cleaning previous build...');
    
    // Bundle JavaScript
    const bundlePath = bundleJS();
    
    // Process other files
    processHTML();
    processCSS();
    createPWAManifest();
    createIcons();
    copyStaticFiles();
    createServiceWorker();
    createDistReadme();
    
    // Calculate total size
    const files = fs.readdirSync(config.distDir);
    let totalSize = 0;
    files.forEach(file => {
      const stats = fs.statSync(path.join(config.distDir, file));
      totalSize += stats.size;
    });
    
    console.log('\n✅ Build completed successfully!');
    console.log(`📦 Total size: ${(totalSize / 1024).toFixed(1)}KB`);
    console.log(`📁 Output directory: ${config.distDir}`);
    console.log('🚀 Run "npm run serve" to test the build');
    
    if (config.production) {
      console.log('\n💡 Production build notes:');
      console.log('   - JavaScript is bundled but not minified');
      console.log('   - CSS is optimized');
      console.log('   - Run "npm run minify" for additional compression');
    }
    
  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

// Run build
build();