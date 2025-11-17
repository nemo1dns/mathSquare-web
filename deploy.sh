#!/bin/bash

# MathSquare Trainer Deployment Script
# Builds and prepares the app for deployment

set -e  # Exit on any error

echo "🚀 MathSquare Trainer - Deployment Builder"
echo "=========================================="

# Check if Node.js is available
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is required but not installed"
    exit 1
fi

# Clean previous builds
echo "🧹 Cleaning previous builds..."
rm -rf dist/*

# Build production version
echo "📦 Building production version..."
node build.js --production

# Check if dist directory has files
if [ ! "$(ls -A dist)" ]; then
    echo "❌ Build failed - dist directory is empty"
    exit 1
fi

# Create deployment package
echo "📁 Creating deployment package..."
cd dist

# Create a deployment info file
cat > DEPLOY_INFO.txt << EOF
MathSquare Trainer - Production Build
=====================================

Build Date: $(date)
Version: 2.0.0
Build Mode: Production

Files included:
$(ls -la)

Total Size: $(du -sh . | cut -f1)

Deployment Instructions:
1. Upload all files to your web server
2. Ensure HTTPS is enabled for PWA functionality
3. Test on mobile devices
4. The app can be installed as PWA on iOS/Android

Features:
- Mobile-optimized for iPhone SE
- Custom number pad (no native keyboard)
- Offline functionality with Service Worker
- Progressive Web App ready
- Modular architecture for easy extension

Support: https://github.com/julianroeth/mathSquare
EOF

# Create simple deployment zip
if command -v zip &> /dev/null; then
    echo "📦 Creating deployment ZIP..."
    zip -r ../mathsquare-trainer-v2.0.0.zip . -x "*.DS_Store" "*.git*"
    echo "✅ Deployment package: mathsquare-trainer-v2.0.0.zip"
fi

cd ..

# Display summary
echo ""
echo "✅ Deployment build completed!"
echo "📦 Files ready in: ./dist/"
echo "📊 Build summary:"
echo "   - Total files: $(ls dist | wc -l | tr -d ' ')"
echo "   - Bundle size: $(du -h dist/app.bundle.js | cut -f1)"
echo "   - CSS size: $(du -h dist/style.min.css | cut -f1)"
echo "   - Total size: $(du -sh dist | cut -f1)"
echo ""
echo "🚀 Next steps:"
echo "   1. Test locally: python3 -m http.server 8080 --directory dist"
echo "   2. Upload dist/ contents to your web server"
echo "   3. Ensure HTTPS for full PWA functionality"
echo ""
echo "📱 Mobile features:"
echo "   ✅ iPhone SE optimized layout"
echo "   ✅ Custom number pad (no keyboard popup)"
echo "   ✅ Touch-optimized UI (48px targets)"
echo "   ✅ PWA installable"
echo "   ✅ Offline ready"
echo "   ✅ Fullscreen gaming mode"
echo ""
echo "🎯 Ready for production deployment!"