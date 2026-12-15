import os
from urllib.request import Request, urlopen
from urllib.error import HTTPError

BASE_URL = os.getenv(
    "CORPORATE_API_BASE_URL",
    "http://127.0.0.1:8000",
).rstrip("/")

governance_key = os.environ["GOVERNANCE_API_KEY"]
hr_key = os.environ["HR_API_KEY"]

scan_path = (
    "/security-scans/APP-002"
    "?commit_sha=" + "2" * 40
)

tests = [
    ("Public health check", "/health", None, 200),
    ("Missing API key", "/policies", None, 401),
    ("Invalid API key", "/policies", "invalid", 401),

    ("Governance access", "/policies", governance_key, 200),
    ("Governance integrations", "/integrations", governance_key, 200),
    ("Governance security scans", scan_path, governance_key, 200),
    ("Governance AI models", "/approved-models", governance_key, 200),

    ("HR access", "/hr/policies", hr_key, 200),

    ("HR denied governance", "/policies", hr_key, 403),
    ("HR denied integrations", "/integrations", hr_key, 403),
    ("HR denied scans", scan_path, hr_key, 403),
    ("HR denied AI models", "/approved-models", hr_key, 403),

    ("Governance denied HR", "/hr/policies", governance_key, 403),
    ("Unauthenticated HR access", "/hr/policies", None, 401),
]

passed = 0

for name, path, key, expected in tests:
    headers = {"x-api-key": key} if key else {}

    request = Request(
        BASE_URL + path,
        headers=headers,
    )

    try:
        with urlopen(request, timeout=30) as response:
            actual = response.status

    except HTTPError as error:
        actual = error.code

    success = actual == expected
    passed += int(success)

    result = "PASS" if success else "FAIL"

    print(
        f"{result} | {name} | "
        f"expected={expected} actual={actual}"
    )

print(f"\nResults: {passed}/{len(tests)} passed")

if passed != len(tests):
    raise SystemExit(1)
