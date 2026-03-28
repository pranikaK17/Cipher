#!/bin/bash
# VCR Backend — Complete Automated Setup
# One command to set everything up (except API keys)
# Usage: chmod +x scripts/full-setup.sh && ./scripts/full-setup.sh

set -e

clear
echo "════════════════════════════════════════════════════════════════"
echo "🛡️  VCR Backend — Full Automated Setup"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "This script will:"
echo "  1. Create Python virtual environment"
echo "  2. Install all dependencies"
echo "  3. Set up .env file"
echo "  4. Run import tests"
echo "  5. Initialize Qdrant (skipped if no API keys)"
echo "  6. Create helpful scripts"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    exit 1
fi

cd "$(dirname "$0")/.."

# Step 1: Virtual Environment
echo ""
echo "───────────────────────────────────────────────────────────────"
echo "📦 Step 1: Creating Virtual Environment"
echo "───────────────────────────────────────────────────────────────"

if [ -d "venv" ]; then
    echo "✅ venv already exists"
else
    python3 -m venv venv
    echo "✅ Virtual environment created"
fi

source venv/bin/activate
echo "✅ Virtual environment activated"

# Step 2: Install Dependencies
echo ""
echo "───────────────────────────────────────────────────────────────"
echo "📚 Step 2: Installing Dependencies"
echo "───────────────────────────────────────────────────────────────"

pip install --quiet --upgrade pip
pip install --quiet -r requirements.txt
echo "✅ All dependencies installed"

# Step 3: Setup .env
echo ""
echo "───────────────────────────────────────────────────────────────"
echo "⚙️  Step 3: Setting Up Environment File"
echo "───────────────────────────────────────────────────────────────"

if [ -f ".env" ]; then
    echo "✅ .env already exists (skipping)"
else
    cp .env.example .env
    echo "✅ .env created from template"
    echo ""
    echo "📝 You must add your API keys to .env:"
    echo "   nano .env  (or open in your editor)"
fi

# Step 4: Import Tests
echo ""
echo "───────────────────────────────────────────────────────────────"
echo "🧪 Step 4: Testing Python Imports"
echo "───────────────────────────────────────────────────────────────"

if python3 -c "
from main import app
from services.grok_client import chat
from services.consensus_client import search_papers
from services.classifier import classify_claim
from services.cache import embed, search_cache
from services.ocr_service import extract_text_from_image
print('✅ All modules imported successfully')
" 2>/dev/null; then
    echo "✅ All Python imports successful"
else
    echo "❌ Import test failed"
    exit 1
fi

# Step 5: Make scripts executable
echo ""
echo "───────────────────────────────────────────────────────────────"
echo "⚙️  Step 5: Making Scripts Executable"
echo "───────────────────────────────────────────────────────────────"

chmod +x scripts/run.sh
chmod +x scripts/test-quick.sh
chmod +x scripts/verify-deploy.sh

echo "✅ All scripts are now executable"

# Step 6: Summary
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✅ SETUP COMPLETE!"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📋 NEXT STEPS:"
echo ""
echo "  1️⃣  Add your API keys to .env:"
echo "      nano .env"
echo ""
echo "      Required keys:"
echo "      • GROK_API_KEY (from console.x.ai)"
echo "      • CONSENSUS_API_KEY (from consensus.app)"
echo "      • OPENAI_API_KEY (from platform.openai.com)"
echo "      • TAVILY_API_KEY (from tavily.com)"
echo "      • QDRANT_URL (from cloud.qdrant.io)"
echo "      • QDRANT_API_KEY (from cloud.qdrant.io)"
echo ""
echo "  2️⃣  Initialize Qdrant (one time):"
echo "      python3 setup_qdrant.py"
echo ""
echo "  3️⃣  Start the development server:"
echo "      ./scripts/run.sh"
echo ""
echo "  4️⃣  In another terminal, run quick tests:"
echo "      ./scripts/test-quick.sh"
echo ""
echo "  5️⃣  Run full test suite:"
echo "      python3 test_endpoints.py"
echo ""
echo "  6️⃣  View API docs in browser:"
echo "      open http://localhost:8000/docs"
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "🚀 Your backend is ready for configuration!"
echo "════════════════════════════════════════════════════════════════"
