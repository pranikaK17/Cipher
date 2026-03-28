#!/bin/bash
# VCR Backend — Quick Test Script
# Run after starting server: ./scripts/test-quick.sh

echo "════════════════════════════════════════════════════════════════"
echo "🧪 VCR Backend — Quick Test"
echo "════════════════════════════════════════════════════════════════"
echo ""

BASE_URL="http://localhost:8000"

# Check if server is running
echo "🔍 Checking if server is running..."
if ! curl -s "$BASE_URL/" > /dev/null 2>&1; then
    echo "❌ Server not running at $BASE_URL"
    echo "   Start the server with: ./scripts/run.sh"
    exit 1
fi
echo "✅ Server is running"
echo ""

# Test health endpoint
echo "📍 Testing GET /"
status=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/")
if [ "$status" = "200" ]; then
    echo "✅ Health check: 200 OK"
    curl -s "$BASE_URL/" | python3 -m json.tool | head -5
else
    echo "❌ Health check failed: $status"
fi
echo ""

# Test stats endpoint
echo "📍 Testing GET /stats"
status=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/stats")
if [ "$status" = "200" ]; then
    echo "✅ Stats endpoint: 200 OK"
    curl -s "$BASE_URL/stats" | python3 -m json.tool
else
    echo "❌ Stats endpoint failed: $status"
fi
echo ""

# Test verify endpoint
echo "📍 Testing POST /verify"
response=$(curl -s -w "\n%{http_code}" -X POST "$BASE_URL/verify" \
  -H "Content-Type: application/json" \
  -d '{"text": "The sky is blue."}' 2>/dev/null)

http_code=$(echo "$response" | tail -1)
body=$(echo "$response" | head -n-1)

if [ "$http_code" = "200" ]; then
    echo "✅ /verify endpoint: 200 OK"
    echo "$body" | python3 -m json.tool | head -15
    echo "..."
else
    echo "❌ /verify endpoint failed: $http_code"
    echo "$body"
fi
echo ""

# Test docs
echo "📍 Testing GET /docs (Swagger UI)"
status=$(curl -s -o /dev/null -w "%{http_code}" "$BASE_URL/docs")
if [ "$status" = "200" ]; then
    echo "✅ Swagger UI: 200 OK (visit $BASE_URL/docs in browser)"
else
    echo "❌ Swagger UI failed: $status"
fi
echo ""

echo "════════════════════════════════════════════════════════════════"
echo "✅ QUICK TEST COMPLETE"
echo "════════════════════════════════════════════════════════════════"
echo ""
echo "📊 For comprehensive tests, run:"
echo "   python3 test_endpoints.py"
echo ""
echo "📚 View full API docs:"
echo "   open http://localhost:8000/docs"
echo ""
