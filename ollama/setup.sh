#!/bin/bash
# TDAPP Ollama Setup Script
# Sets up the custom ADHD coach model

set -e

echo "🧠 TDAPP Ollama Setup"
echo "===================="

# Check if Ollama is installed
if ! command -v ollama &> /dev/null; then
    echo "❌ Ollama is not installed."
    echo ""
    echo "Install Ollama first:"
    echo "  brew install ollama"
    echo ""
    echo "Or download from: https://ollama.ai"
    exit 1
fi

echo "✓ Ollama is installed"

# Check if Ollama is running
if ! curl -s http://localhost:11434/api/tags > /dev/null 2>&1; then
    echo "⚠️ Ollama is not running. Starting..."
    ollama serve &
    sleep 3
fi

echo "✓ Ollama is running"

# Get the directory where this script is located
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Pull base model first
echo ""
echo "📦 Pulling base model (phi3:mini)..."
echo "   This may take a few minutes on first run..."
ollama pull phi3:mini

# Create custom model
echo ""
echo "🔧 Creating TDAPP Coach model..."
cd "$SCRIPT_DIR"
ollama create tdapp-coach -f Modelfile

echo ""
echo "✅ Setup complete!"
echo ""
echo "Available models:"
ollama list | grep -E "(tdapp-coach|phi3)"
echo ""
echo "Test the model:"
echo "  ollama run tdapp-coach 'Hello! I need help focusing today.'"
echo ""
echo "Start TDAPP:"
echo "  cd .. && npm run dev"
