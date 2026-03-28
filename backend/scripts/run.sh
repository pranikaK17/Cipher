#!/bin/bash
# VCR Backend — Start Server Script
# Usage: ./scripts/run.sh

set -e

# Check and activate virtual environment (.venv preferred, then venv)
if [ -d ".venv" ]; then
    source .venv/bin/activate
elif [ -d "venv" ]; then
    source venv/bin/activate
else
    echo "❌ Virtual environment not found (.venv or venv). Run scripts/setup.sh first."
    exit 1
fi

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "❌ .env file not found. Run scripts/setup.sh first or copy .env.example"
    exit 1
fi

# Check if Qdrant is initialized
if [ ! -f ".qdrant_initialized" ]; then
    echo "⚠️  Qdrant collection may not be initialized."
    echo "Run: python3 setup_qdrant.py"
fi

# Print header
echo ""
echo "════════════════════════════════════════════════════════════════"
echo "🛡️  VCR Backend — Starting Server"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "🔗 Server will start on: http://127.0.0.1:8000"
echo "📚 API docs available at: http://127.0.0.1:8000/docs"
echo ""
echo "Press Ctrl+C to stop the server"
echo "════════════════════════════════════════════════════════════════"
echo ""

# Start server
uvicorn main:app --reload --host 127.0.0.1 --port 8000
