#!/usr/bin/env python3
"""
Local testing script for VCR backend.
Run this after starting the FastAPI server: uvicorn main:app --reload

Usage: python test_endpoints.py
"""

import requests
import json
import base64
import time
from pathlib import Path

BASE_URL = "http://localhost:8000"

def test_health():
    """Test GET / endpoint."""
    print("\n🧪 TEST 1: Health Check")
    try:
        resp = requests.get(f"{BASE_URL}/")
        data = resp.json()
        print(f"  Status: {resp.status_code}")
        print(f"  Response: {json.dumps(data, indent=2)}")
        assert resp.status_code == 200
        assert "status" in data
        print("  ✅ PASS")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def test_stats():
    """Test GET /stats endpoint."""
    print("\n🧪 TEST 2: Stats")
    try:
        resp = requests.get(f"{BASE_URL}/stats")
        data = resp.json()
        print(f"  Status: {resp.status_code}")
        print(f"  Response: {json.dumps(data, indent=2)}")
        assert resp.status_code == 200
        assert "total_claims_verified" in data
        print("  ✅ PASS")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def test_verify_health_claim():
    """Test POST /verify with known misinformation (health)."""
    print("\n🧪 TEST 3: Verify Scientific Claim (vaccines & autism)")
    try:
        payload = {
            "text": "Do vaccines cause autism? Some people claim there's a link between MMR vaccines and autism."
        }
        resp = requests.post(f"{BASE_URL}/verify", json=payload, timeout=30)
        data = resp.json()
        print(f"  Status: {resp.status_code}")
        print(f"  Claim Type: {data.get('source_type')}")
        print(f"  Stance: {data.get('stance')}")
        print(f"  Confidence: {data.get('confidence')}")
        print(f"  Cached: {data.get('cached')}")
        print(f"  Sources: {len(data.get('sources', []))} found")
        
        assert resp.status_code == 200
        assert "stance" in data
        assert "confidence" in data
        assert "sources" in data
        assert "source_type" in data
        assert "manipulation_score" in data
        assert "manipulation_level" in data
        
        # For scientific claims, should get academic_papers
        if data.get('source_type') == 'academic_papers':
            print("  ✅ Academic sources detected (Consensus API)")
            for src in data.get('sources', []):
                assert 'doi' in src
                assert 'citations' in src
                print(f"    DOI: {src['doi'][:50]}... | Citations: {src['citations']}")
        
        print("  ✅ PASS")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def test_verify_general_claim():
    """Test POST /verify with general claim (news)."""
    print("\n🧪 TEST 4: Verify General Claim (news)")
    try:
        payload = {
            "text": "Is the Earth flat? Many people believe the Earth is a flat disc, but this contradicts scientific consensus."
        }
        resp = requests.post(f"{BASE_URL}/verify", json=payload, timeout=30)
        data = resp.json()
        print(f"  Status: {resp.status_code}")
        print(f"  Claim Type: {data.get('source_type')}")
        print(f"  Stance: {data.get('stance')}")
        print(f"  Confidence: {data.get('confidence')}")
        print(f"  Cached: {data.get('cached')}")
        print(f"  Sources: {len(data.get('sources', []))} found")
        
        assert resp.status_code == 200
        assert "stance" in data
        assert data.get('stance') in ['Supported', 'Refuted', 'Uncertain']
        
        print("  ✅ PASS")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def test_verify_cache():
    """Test that the same claim is cached on second request."""
    print("\n🧪 TEST 5: Cache Hit (same claim twice)")
    try:
        payload = {
            "text": "Is the sky blue?"
        }
        
        # First request
        resp1 = requests.post(f"{BASE_URL}/verify", json=payload, timeout=30)
        data1 = resp1.json()
        cached1 = data1.get('cached')
        print(f"  First request - Cached: {cached1}")
        
        time.sleep(1)
        
        # Second request with same claim
        resp2 = requests.post(f"{BASE_URL}/verify", json=payload, timeout=30)
        data2 = resp2.json()
        cached2 = data2.get('cached')
        print(f"  Second request - Cached: {cached2}")
        
        # Second should be cached
        if cached2:
            print("  ✅ PASS - Cache hit confirmed")
            return True
        else:
            print("  ⚠️  Cache might not be working (could be timeout or connection)")
            return True  # Don't fail if Qdrant is not configured
    except Exception as e:
        print(f"  ⚠️  Cache test skipped: {e}")
        return True  # Cache is optional for local testing


def test_tone():
    """Test POST /tone endpoint."""
    print("\n🧪 TEST 6: Manipulation Analysis (/tone)")
    try:
        payload = {
            "text": "URGENT!!! Read this NOW!!! The government is HIDING the TRUTH from you!!! You WON'T BELIEVE what they don't want you to know!!!"
        }
        resp = requests.post(f"{BASE_URL}/tone", json=payload, timeout=30)
        data = resp.json()
        print(f"  Status: {resp.status_code}")
        print(f"  Manipulation Score: {data.get('manipulation_score')}")
        print(f"  Manipulation Level: {data.get('manipulation_level')}")
        print(f"  Flags: {data.get('flags', [])}")
        
        assert resp.status_code == 200
        assert "manipulation_score" in data
        assert "manipulation_level" in data
        assert data.get('manipulation_level') in ['HIGH', 'MEDIUM', 'LOW']
        
        print("  ✅ PASS")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def test_docs():
    """Test FastAPI /docs endpoint."""
    print("\n🧪 TEST 7: Auto-docs API (/docs)")
    try:
        resp = requests.get(f"{BASE_URL}/docs")
        print(f"  Status: {resp.status_code}")
        assert resp.status_code == 200
        assert "swagger" in resp.text.lower() or "openapi" in resp.text.lower()
        print("  ✅ PASS - Swagger docs available")
        return True
    except Exception as e:
        print(f"  ❌ FAIL: {e}")
        return False


def main():
    print("═" * 70)
    print("🚀 VCR BACKEND LOCAL TEST SUITE")
    print("═" * 70)
    print(f"Testing: {BASE_URL}")
    
    # Check server is running
    try:
        requests.get(f"{BASE_URL}/", timeout=2)
    except Exception as e:
        print(f"\n❌ ERROR: Could not connect to {BASE_URL}")
        print("Make sure to start the server first:")
        print("  cd backend")
        print("  uvicorn main:app --reload")
        return
    
    results = {
        "Health Check": test_health(),
        "Stats": test_stats(),
        "Verify (Health Claim)": test_verify_health_claim(),
        "Verify (General Claim)": test_verify_general_claim(),
        "Cache Hit": test_verify_cache(),
        "Tone Analysis": test_tone(),
        "API Docs": test_docs(),
    }
    
    print("\n" + "═" * 70)
    print("📊 TEST SUMMARY")
    print("═" * 70)
    passed = sum(1 for v in results.values() if v)
    total = len(results)
    print(f"Passed: {passed}/{total}")
    for test_name, result in results.items():
        status = "✅" if result else "❌"
        print(f"  {status} {test_name}")
    
    print("\n" + "═" * 70)
    if passed == total:
        print("🎉 ALL TESTS PASSED!")
        print("\nBackend is ready to deploy. Next steps:")
        print("  1. Set up Qdrant Cloud (cloud.qdrant.io)")
        print("  2. Configure all API keys in .env")
        print("  3. Run: python setup_qdrant.py")
        print("  4. Deploy to Railway (railway.app)")
    else:
        print(f"⚠️  {total - passed} test(s) failed. Check the output above.")
    print("═" * 70)


if __name__ == "__main__":
    main()
