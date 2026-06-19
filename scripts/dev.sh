#!/bin/bash
# TDAPP Development Script

set -e

echo "🧠 TDAPP Development Environment"
echo "================================="

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+."
    exit 1
fi

echo -e "${GREEN}✓${NC} Node.js $(node -v)"

# Check npm
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo -e "${GREEN}✓${NC} npm $(npm -v)"

# Install dependencies if needed
if [ ! -d "node_modules" ]; then
    echo ""
    echo "📦 Installing dependencies..."
    npm install
fi

# Check Ollama
echo ""
if command -v ollama &> /dev/null; then
    echo -e "${GREEN}✓${NC} Ollama installed"

    if curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
        echo -e "${GREEN}✓${NC} Ollama is running"

        # Check for tdapp-coach model
        if ollama list | grep -q "tdapp-coach"; then
            echo -e "${GREEN}✓${NC} tdapp-coach model ready"
        else
            echo -e "${YELLOW}⚠${NC} tdapp-coach model not found"
            echo "   Run: cd ollama && ./setup.sh"
        fi
    else
        echo -e "${YELLOW}⚠${NC} Ollama is not running"
        echo "   Run: ollama serve"
    fi
else
    echo -e "${YELLOW}⚠${NC} Ollama not installed (AI features will be offline)"
    echo "   Install: brew install ollama"
fi

# Start development server
echo ""
echo "🚀 Starting development server..."
echo "   Local:   http://localhost:5173"
echo "   Network: http://$(ipconfig getifaddr en0 2>/dev/null || echo 'localhost'):5173"
echo ""

npm run dev
