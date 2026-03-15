#!/usr/bin/env python3
"""
Test CricAPI connection and response format
"""
import asyncio
import httpx
import json

API_KEY = "b31e226a-7a78-4ae4-aa21-493bd662a160"

async def test_cricapi():
    print("=" * 70)
    print("Testing CricAPI Connection")
    print("=" * 70)

    async with httpx.AsyncClient(timeout=30.0) as client:
        # Test 1: Get matches
        print("\n1️⃣  Testing: GET /matches with leagues=ipl&year=2026")
        url = "https://api.cricapi.com/v2/matches"
        params = {
            "apikey": API_KEY,
            "leagues": "ipl",
            "year": "2026"
        }

        try:
            resp = await client.get(url, params=params)
            print(f"   Status: {resp.status_code}")
            data = resp.json()

            print(f"   Response keys: {list(data.keys())}")

            if "data" in data:
                matches = data.get("data", [])
                print(f"   Matches found: {len(matches)}")
                if matches:
                    print(f"   First match: {json.dumps(matches[0], indent=2)[:300]}...")
                else:
                    print("   ⚠️  Empty matches array")

            if "info" in data:
                print(f"   Info: {data['info']}")

        except Exception as e:
            print(f"   ❌ Error: {e}")

        # Test 2: Get all cricket matches (no filter)
        print("\n2️⃣  Testing: GET /matches (no year/league filter)")
        params2 = {"apikey": API_KEY}

        try:
            resp = await client.get(url, params=params2)
            print(f"   Status: {resp.status_code}")
            data = resp.json()

            if "data" in data:
                matches = data.get("data", [])
                print(f"   Matches found: {len(matches)}")
                if matches:
                    print(f"   First match: {json.dumps(matches[0], indent=2)[:300]}...")

        except Exception as e:
            print(f"   ❌ Error: {e}")

        # Test 3: Latest matches
        print("\n3️⃣  Testing: GET /matches?offset=0")
        params3 = {"apikey": API_KEY, "offset": "0"}

        try:
            resp = await client.get(url, params=params3)
            print(f"   Status: {resp.status_code}")
            data = resp.json()

            print(f"   Response keys: {list(data.keys())}")
            if "data" in data:
                matches = data.get("data", [])
                print(f"   Matches found: {len(matches)}")

        except Exception as e:
            print(f"   ❌ Error: {e}")

        print("\n" + "=" * 70)
        print("Summary:")
        print("=" * 70)
        print("If matches found: ✅ API is working, update cricket_fetcher.py")
        print("If no matches: ⚠️  CricAPI free tier might not have 2026 data")
        print("=" * 70)

asyncio.run(test_cricapi())
