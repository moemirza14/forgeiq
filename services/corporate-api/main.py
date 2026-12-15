import json
from pathlib import Path

from fastapi import FastAPI, Depends
from auth import require_governance, require_hr

app = FastAPI(
    title="Meridian Capital Corporate API",
    description="Simulated enterprise governance systems for ForgeIQ.",
    version="0.1.0",
)

DATA_DIR = Path(__file__).resolve().parent / "data"


def load_json(filename: str):
    path = DATA_DIR / filename

    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


@app.get("/health")
def health():
    return {
        "status": "healthy",
        "service": "meridian-corporate-api",
        "version": "0.1.0",
        "environment": "demo",
    }


@app.get("/policies", tags=["Governance"], dependencies=[Depends(require_governance)])
def get_policies():
    return load_json("policies.json")


@app.get("/integrations", tags=["Governance"], dependencies=[Depends(require_governance)])
def get_integrations():
    return load_json("integrations.json")


from fastapi import HTTPException, Query


@app.get("/security-scans/{app_id}", tags=["Security"], dependencies=[Depends(require_governance)])
def get_security_scan(
    app_id: str,
    commit_sha: str = Query(
        ...,
        pattern=r"^[a-fA-F0-9]{40}$"
    ),
):
    data = load_json("security-scans.json")

    for scan in data["scans"]:
        if (
            scan["application_id"] == app_id
            and scan["commit_sha"] == commit_sha.lower()
        ):
            return {
                "environment": "demo",
                "simulated": True,
                "scan": scan,
            }

    raise HTTPException(
        status_code=404,
        detail="No security evidence found for this application and commit.",
    )


@app.get("/approved-models", tags=["AI Governance"], dependencies=[Depends(require_governance)])
def get_approved_models() -> dict[str, object]:
    return load_json("approved-models.json")


@app.get("/hr/policies", tags=["Business APIs"], dependencies=[Depends(require_hr)])
def get_hr_policies() -> dict[str, object]:
    return load_json("hr-policies.json")
