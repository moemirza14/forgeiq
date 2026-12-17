import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";

import {
  collectGovernanceEvidence,
} from "@/lib/governance/evidence";

import {
  resolveApprovedModel,
} from "@/lib/governance/schemas";

export async function GET(request: Request) {
  await connection();

  const headers = {
    "Cache-Control": "no-store",
  };

  const expected = process.env.INTEGRATION_CHECK_KEY;
  const supplied = request.headers.get("x-diagnostic-key");

  if (
    !expected ||
    !supplied ||
    Buffer.byteLength(expected) !== Buffer.byteLength(supplied) ||
    !timingSafeEqual(
      Buffer.from(expected),
      Buffer.from(supplied)
    )
  ) {
    return Response.json(
      { message: "Unauthorised diagnostic request." },
      { status: 401, headers }
    );
  }

  const start = performance.now();

  try {
    const evidence = await collectGovernanceEvidence(
      "APP-002",
      "2".repeat(40)
    );

    const model = resolveApprovedModel(
      evidence.models,
      "Internal"
    );

    return Response.json(
      {
        status: "connected",
        service: "meridian-corporate-api",
        environment: "demo",
        catalogues: {
          policies: evidence.policies.policies.length,
          integrations:
            evidence.integrations.integrations.length,
          approvedModels: evidence.models.models.filter(
            model => model.status === "approved"
          ).length,
        },
        securityEvidenceRetrieved: true,
        securityEvidenceSimulated:
          evidence.security.simulated,
        schemaValidation: "passed",
        evidenceIntegrity: "passed",
        modelGovernance: {
          status: "authorised",
          model: model.catalogueId,
          catalogueVersion:
            evidence.models.catalogue_version,
        },
        latencyMs: Math.round(
          performance.now() - start
        ),
        checkedAt: new Date().toISOString(),
      },
      { headers }
    );
  } catch {
    console.error(
      "Corporate evidence or model validation failed."
    );

    return Response.json(
      {
        status: "unavailable",
        message:
          "Corporate evidence or model validation failed.",
      },
      { status: 503, headers }
    );
  }
}
