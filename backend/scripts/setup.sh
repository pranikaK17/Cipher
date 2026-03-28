#!/bin/bash
# VCR Backend — Automated Setup Script
# Run this FIRST: chmod +x scripts/setup.sh && ./scripts/setup.sh

set -e  # Exit on error

echo "════════════════════════════════════════════════════════════════"
echo "🛡️  VCR Backend — Automated Setup"
echo "════════════════════════════════════════════════════════════════"

# Check Python version
echo ""
echo "📋 Checking Python version..."
python_version=$(python3 --version 2>&1 | awk '{print $2}')
echo "✅ Python $python_version detected"

if [[ ! $python_version == 3.1* ]]; then
    echo "⚠️  Warning: Python 3.12+ recommended. Current: $python_version"
fi

# Create virtual environment
echo ""
echo "📦 Creating virtual environment..."
if [ -d "venv" ]; then
    echo "✅ venv already exists, skipping..."
else
    python3 -m venv venv
    echo "✅ Virtual environment created"
fi

# Activate virtual environment
echo ""
echo "🔌 Activating virtual environment..."
source venv/bin/activate || (echo "❌ Failed to activate venv" && exit 1)
echo "✅ Virtual environment activated"

# Upgrade pip
echo ""
echo "🔄 Upgrading pip..."
pip install --quiet --upgrade pip setuptools wheel

# Install dependencies
echo ""
echo "📚 Installing Python dependencies..."
if pip install -q -r requirements.txt; then
    echo "✅ All packages installed successfully"
else
    echo "❌ Failed to install packages"
    exit 1
fi

# Create .env if it doesn't exist
echo ""
echo "⚙️  Checking environment configuration..."
if [ -f ".env" ]; then
    echo "✅ .env file exists"
    echo ""
    echo "📝 Current .env status:"
    echo "   GROK_API_KEY: $(grep -q GROK_API_KEY .env && echo '✅ Set' || echo '❌ Missing')"
    echo "   CONSENSUS_API_KEY: $(grep -q CONSENSUS_API_KEY .env && echo '✅ Set' || echo '❌ Missing')"
    echo "   OPENAI_API_KEY: $(grep -q OPENAI_API_KEY .env && echo '✅ Set' || echo '❌ Missing')"
    echo "   TAVILY_API_KEY: $(grep -q TAVILY_API_KEY .env && echo '✅ Set' || echo '❌ Missing')"
    echo "   QDRANT_URL: $(grep -q QDRANT_URL .env && echo '✅ Set' || echo '❌ Missing')"
    echo "   QDRANT_API_KEY: $(grep -q QDRANT_API_KEY .env && echo '✅ Set' || echo '❌ Missing')"
else
    echo "⚠️  .env file not found. Creating from template..."
    cp .env.example .env
    echo "✅ .env created (now fill in your API keys)"
fi

# Test imports
echo ""
echo "🧪 Testing Python imports..."
if python3 -c "from main import app; from services.grok_client import chat; from services.consensus_client import search_papers; print('✅ All imports successful')" 2>/dev/null; then
    echo "✅ All core modules import successfully"
else
    echo "❌ Import check failed"
    exit 1
fi

# Summary
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✅ SETUP COMPLETE!"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📝 Next steps:"
echo "  1. Fill in your API keys in .env file:"
echo "     • GROK_API_KEY (from console.x.ai)"
echo "     • CONSENSUS_API_KEY (from consensus.app)"
echo "     • OPENAI_API_KEY (from platform.openai.com)"
echo "     • TAVILY_API_KEY (from tavily.com)"
echo "     • QDRANT_URL + QDRANT_API_KEY (from cloud.qdrant.io)"
echo ""
echo "  2. Initialize Qdrant collection:"
echo "     python3 setup_qdrant.py"
echo ""
echo "  3. Start the server:"
echo "     ./scripts/run.sh"
echo ""
echo "  4. Test endpoints:"
echo "     python3 test_endpoints.py"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✨ Backend is ready for configuration!"
echo "════════════════════════════════════════════════════════════════"
