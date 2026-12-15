import os
import secrets

from fastapi import Depends, HTTPException
from fastapi.security import APIKeyHeader


GOVERNANCE_API_KEY = os.getenv("GOVERNANCE_API_KEY", "")
HR_API_KEY = os.getenv("HR_API_KEY", "")


if (
    len(GOVERNANCE_API_KEY) < 32
    or len(HR_API_KEY) < 32
    or GOVERNANCE_API_KEY == HR_API_KEY
):
    raise RuntimeError(
        "Two distinct, secure API keys must be configured."
    )


api_key_header = APIKeyHeader(
    name="x-api-key",
    auto_error=False,
    description="Meridian Capital service API credential",
)


def authenticate(
    api_key: str | None = Depends(api_key_header),
) -> str:
    if not api_key:
        raise HTTPException(
            status_code=401,
            detail="API key required.",
            headers={"WWW-Authenticate": "APIKey"},
        )

    governance_match = secrets.compare_digest(
        api_key.encode(),
        GOVERNANCE_API_KEY.encode(),
    )

    hr_match = secrets.compare_digest(
        api_key.encode(),
        HR_API_KEY.encode(),
    )

    if governance_match:
        return "governance"

    if hr_match:
        return "hr"

    raise HTTPException(
        status_code=401,
        detail="Invalid API key.",
        headers={"WWW-Authenticate": "APIKey"},
    )


def require_governance(
    scope: str = Depends(authenticate),
):
    if scope != "governance":
        raise HTTPException(
            status_code=403,
            detail="Governance permission required.",
        )


def require_hr(
    scope: str = Depends(authenticate),
):
    if scope != "hr":
        raise HTTPException(
            status_code=403,
            detail="HR permission required.",
        )
