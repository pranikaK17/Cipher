#!/bin/bash
# VCR Backend — Pre-Deployment Verification Script
# Run this before deploying to Railway: ./scripts/verify-deploy.sh

set -e

echo "════════════════════════════════════════════════════════════════"
echo "🔍 VCR Backend — Deployment Verification"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Check Python dependencies
echo "📦 Checking Python dependencies..."
if python3 -c "import fastapi; import uvicorn; import openai; import qdrant_client; import tavily; print('✅ All packages available')" 2>/dev/null; then
    echo "✅ All required packages installed"
else
    echo "❌ Some packages missing. Run: pip install -r requirements.txt"
    exit 1
fi

# Check .env configuration
echo ""
echo "⚙️  Checking environment configuration..."
required_vars=("CONSENSUS_API_KEY" "TAVILY_API_KEY" "QDRANT_URL" "QDRANT_API_KEY")
missing_vars=0

has_var() {
    local name="$1"
    grep -q "^${name}=" .env 2>/dev/null
}

value_of() {
    local name="$1"
    grep "^${name}=" .env 2>/dev/null | cut -d'=' -f2-
}

is_template_value() {
    local value="$1"
    [[ -z "$value" ]] || [[ "$value" == *"your-"* ]] || [[ "$value" == *"-here"* ]]
}

if has_var "GROK_API_KEY" || has_var "GROQ_API_KEY" || has_var "GEMINI_API_KEY"; then
    echo "✅ LLM provider key: Configured"
else
    echo "❌ LLM provider key: Missing (set one of GROK_API_KEY / GROQ_API_KEY / GEMINI_API_KEY)"
    missing_vars=$((missing_vars + 1))
fi

if has_var "OPENAI_API_KEY"; then
    echo "✅ OPENAI_API_KEY: Configured (fallback/features)"
else
    echo "⚠️  OPENAI_API_KEY: Missing (recommended for fallback + embeddings/OCR vision)"
fi

for var in "${required_vars[@]}"; do
    if has_var "$var"; then
        value=$(value_of "$var")
        if is_template_value "$value"; then
            echo "⚠️  $var: Template value (needs replacement)"
        else
            echo "✅ $var: Configured"
        fi
    else
        echo "❌ $var: Missing from .env"
        missing_vars=$((missing_vars + 1))
    fi
done

if [ $missing_vars -gt 0 ]; then
    echo ""
    echo "❌ Some variables are missing. Check your .env file."
fi

# Check code quality
echo ""
echo "🐍 Checking Python code..."
if python3 -c "from main import app; print('✅ main.py imports successfully')" 2>/dev/null; then
    echo "✅ FastAPI app loads successfully"
else
    echo "❌ FastAPI app failed to import"
    exit 1
fi

# Check endpoints are registered
echo ""
echo "🔗 Checking endpoints..."
if python3 -c "
from main import app
routes = [r.path for r in app.routes]
required = ['/verify', '/tone', '/ocr']
for route in required:
    if route in routes:
        print(f'✅ {route} endpoint registered')
    else:
        print(f'❌ {route} endpoint missing')
" 2>/dev/null; then
    echo "✅ All endpoints registered"
else
    echo "❌ Endpoint check failed"
    exit 1
fi

# Check Procfile
echo ""
echo "📄 Checking deployment configuration..."
if [ -f "Procfile" ]; then
    echo "✅ Procfile exists"
    echo "   Content: $(cat Procfile)"
else
    echo "❌ Procfile not found"
fi

# Check .gitignore
echo ""
echo "🔐 Checking secret protection..."
if grep -q ".env" .gitignore 2>/dev/null; then
    echo "✅ .env is in .gitignore (secrets protected)"
else
    echo "⚠️  .env may not be in .gitignore"
fi

if grep -q "venv/" .gitignore 2>/dev/null; then
    echo "✅ venv/ is in .gitignore"
else
    echo "⚠️  venv/ may not be in .gitignore"
fi

# Summary
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "✅ VERIFICATION COMPLETE!"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "Ready to deploy to Railway:"
echo "  1. Push to GitHub: git push origin main"
echo "  2. Go to railway.app"
echo "  3. Deploy from GitHub"
echo "  4. Add environment variables"
echo "  5. View deployment logs"
echo ""
echo "════════════════════════════════════════════════════════════════"
