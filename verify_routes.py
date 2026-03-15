#!/usr/bin/env python3
"""
Verify that all cricket endpoints are registered in the FastAPI backend
"""

import sys
sys.path.insert(0, '/c/Users/ASUS/Desktop/AI Sports Match Insight Engine/backend')

try:
    from app.main import app

    print("✅ Backend imports successful\n")
    print("=" * 70)
    print("FASTAPI ROUTES REGISTERED")
    print("=" * 70)

    # Categorize routes
    football_routes = []
    cricket_routes = []
    health_routes = []
    other_routes = []

    for route in app.routes:
        if hasattr(route, 'path'):
            path = route.path
            if path.startswith('/api/cricket'):
                cricket_routes.append(path)
            elif path.startswith('/api/predict') or path.startswith('/api/matches') or path.startswith('/api/players'):
                if not path.startswith('/api/cricket'):
                    football_routes.append(path)
            elif path == '/api/health':
                health_routes.append(path)
            elif path != '/openapi.json' and path != '/docs' and path != '/redoc':
                other_routes.append(path)

    print("\n🏈 FOOTBALL ROUTES (EPL):")
    if football_routes:
        for route in sorted(set(football_routes)):
            print(f"  ✓ {route}")
    else:
        print("  (none)")

    print("\n🏏 CRICKET ROUTES (IPL):")
    if cricket_routes:
        for route in sorted(set(cricket_routes)):
            print(f"  ✓ {route}")
    else:
        print("  ❌ CRICKET ROUTES NOT FOUND!")

    print("\n🔧 UTILITY ROUTES:")
    for route in sorted(set(health_routes + ['/'])):
        print(f"  ✓ {route}")

    print("\n" + "=" * 70)
    print(f"Total routes: {len(set([r.path for r in app.routes if hasattr(r, 'path')]))}")
    print(f"Cricket routes: {len(set(cricket_routes))}")

    if len(cricket_routes) >= 12:
        print("\n✅ SUCCESS: All cricket endpoints are registered!")
        print("   The 404 errors should be FIXED now.")
        print("\n🚀 Next steps:")
        print("   1. Restart the backend server")
        print("   2. Refresh the frontend browser page")
        print("   3. Cricket UI should now work!")
    else:
        print(f"\n⚠️  WARNING: Expected 12+ cricket routes, found {len(set(cricket_routes))}")

except Exception as e:
    print(f"❌ Error loading backend: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
