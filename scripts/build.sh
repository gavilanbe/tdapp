#!/bin/bash
# TDAPP Build Script

set -e

echo "🧠 TDAPP Production Build"
echo "========================="

# Clean previous build
if [ -d "dist" ]; then
    echo "🧹 Cleaning previous build..."
    rm -rf dist
fi

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Type check
echo "🔍 Type checking..."
npm run type-check 2>/dev/null || npx tsc --noEmit

# Build
echo "🏗️ Building..."
npm run build

# Build info
echo ""
echo "✅ Build complete!"
echo ""
echo "📊 Build stats:"
du -sh dist/
echo ""
echo "📁 Contents:"
ls -la dist/

echo ""
echo "To preview locally:"
echo "  npm run preview"
echo ""
echo "To deploy with Docker:"
echo "  docker-compose up -d"
