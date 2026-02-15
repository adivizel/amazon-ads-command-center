"""Smoke test — hits all API endpoints and verifies 200 responses."""
import sys
import os
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

ENDPOINTS = [
    ("GET", "/api/portfolio"),
    ("GET", "/api/portfolio?granularity=weekly"),
    ("GET", "/api/v1/campaigns"),
    ("GET", "/api/v1/campaigns?limit=5"),
    ("GET", "/api/analytics"),
    ("GET", "/api/v1/recommendations?level=targeting&limit=5"),
    ("GET", "/api/v1/recommendations?level=search_term&limit=5"),
    ("GET", "/api/v1/negatives"),
    ("GET", "/api/v1/decisions"),
    ("GET", "/api/v1/morning-brief"),
    ("GET", "/api/v1/products"),
    ("GET", "/api/v1/anomalies"),
    ("GET", "/api/v1/budget-pacing"),
    ("GET", "/api/v1/harvest-candidates"),
    ("GET", "/api/v1/competitor-terms"),
    ("GET", "/api/health"),
]


def test_smoke_all_endpoints():
    """Hit every GET endpoint and assert 200."""
    failures = []
    for method, url in ENDPOINTS:
        resp = client.get(url)
        if resp.status_code != 200:
            failures.append(f"{method} {url} -> {resp.status_code}")
    assert not failures, f"Failed endpoints:\n" + "\n".join(failures)


if __name__ == "__main__":
    print(f"Smoke testing {len(ENDPOINTS)} endpoints...")
    for method, url in ENDPOINTS:
        resp = client.get(url)
        status = "✓" if resp.status_code == 200 else "✗"
        print(f"  {status} {method} {url} -> {resp.status_code}")
    print("Done!")
