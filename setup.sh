#!/bin/bash

# 🚀 Cipher Automated Setup Script
# This script sets up the entire project in one command

set -e

echo "╔════════════════════════════════════════════════════╗"
echo "║         CIPHER - AUTOMATED SETUP SCRIPT            ║"
echo "║  Fact-checking extension with AI + semantic cache  ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 1: VERIFY PREREQUISITES
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo "📋 Checking prerequisites..."

if ! command -v python3 &> /dev/null; then
    echo "❌ Python 3 not found. Install from https://python.org"
    exit 1
fi
PYTHON_VERSION=$(python3 -c 'import sys; print(".".join(map(str, sys.version_info[:2])))')
echo "✓ Python $PYTHON_VERSION found"

if ! command -v node &> /dev/null; then
    echo "❌ Node.js not found. Install from https://nodejs.org"
    exit 1
fi
NODE_VERSION=$(node -v)
echo "✓ Node $NODE_VERSION found"

if ! command -v npm &> /dev/null; then
    echo "❌ npm not found"
    exit 1
fi
NPM_VERSION=$(npm -v)
echo "✓ npm $NPM_VERSION found"

echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 2: BACKEND SETUP
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo "🔧 Setting up backend..."
cd backend

# Activate venv or create if needed
if [ -d ".venv" ]; then
    echo "✓ Virtual environment exists"
    source .venv/bin/activate
else
    echo "✓ Creating virtual environment..."
    python3 -m venv .venv
    source .venv/bin/activate
fi

# Install dependencies
echo "✓ Installing Python dependencies..."
pip install -q -r requirements.txt

# Check .env
if [ ! -f ".env" ]; then
    echo "✓ .env not found, using .env example"
    cp .env.example .env
    echo "⚠️  IMPORTANT: Edit backend/.env with your API keys"
fi

echo "✓ Backend setup complete"
cd ..
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 3: DASHBOARD SETUP
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo "🎨 Setting up dashboard..."
cd dashboard

# Install dependencies
if [ ! -d "node_modules" ]; then
    echo "✓ Installing npm dependencies..."
    npm install -q
else
    echo "✓ node_modules exists"
fi

# Check .env.local
if [ ! -f ".env.local" ]; then
    echo "✓ Creating .env.local"
    echo "NEXT_PUBLIC_BACKEND_URL=http://localhost:8000" > .env.local
fi

echo "✓ Dashboard setup complete"
cd ..
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# STEP 4: EXTENSION VALIDATION
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo "🔌 Validating extension..."

if [ -f "cipher-extension/manifest.json" ]; then
    echo "✓ manifest.json found"
else
    echo "❌ manifest.json not found"
    exit 1
fi

if [ -f "cipher-extension/content.js" ]; then
    echo "✓ content.js found"
else
    echo "❌ content.js not found"
    exit 1
fi

if [ -d "cipher-extension/icons" ]; then
    ICON_COUNT=$(find cipher-extension/icons -name "*.png" | wc -l)
    echo "✓ Icons directory found ($ICON_COUNT icons)"
else
    echo "⚠️  icons directory not found"
fi

echo "✓ Extension validation complete"
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# FINAL STATUS
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

echo "╔════════════════════════════════════════════════════╗"
echo "║         ✅ SETUP COMPLETE - YOU'RE READY!          ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""
echo "📖 NEXT STEPS:"
echo ""
echo "1️⃣  BACKEND (Terminal 1):"
echo "   cd backend"
echo "   source .venv/bin/activate"
echo "   uvicorn main:app --reload"
echo "   → http://localhost:8000/docs"
echo ""
echo "2️⃣  DASHBOARD (Terminal 2):"
echo "   cd dashboard"
echo "   npm run dev"
echo "   → http://localhost:3000"
echo ""
echo "3️⃣  EXTENSION:"
echo "   • Go to chrome://extensions/"
echo "   • Enable 'Developer mode'"
echo "   • Click 'Load unpacked'"
echo "   • Select cipher-extension/"
echo ""
echo "4️⃣  TEST:"
echo "   • Visit any website"
echo "   • Highlight text"
echo "   • Click Cipher extension icon"
echo ""
echo "⚠️  IMPORTANT:"
echo "   Edit backend/.env with your real API keys before running!"
echo "   • OPENAI_API_KEY"
echo "   • TAVILY_API_KEY"
echo "   • QDRANT_URL and QDRANT_API_KEY"
echo ""
echo "For full docs, see COMPLETE_RUN_GUIDE.md"
echo ""
