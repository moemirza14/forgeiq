import { timingSafeEqual } from "node:crypto";
import { connection } from "next/server";

import {
  getCorporatePolicies,
  getApprovedIntegrations,
  getApprovedModels,
  getSecurityScan,
} from "@/lib/corporate-api";

function countRecords(data: unknown, field: string): number {
  if (
    typeof data !== "object" ||
    data === null ||
    !Object.hasOwn(data, field)
  ) {
    throw new Error("Unexpected corporate API response.");
  }

  const records = (data as Record<string, unknown>)[field];

  if (!Array.isArray(records)) {
    throw new Error("Unexpected corporate catalogue format.");
  }

  return records.length;
}

export async function GET(request: Request) {
  await connection();

  const expected = process.env.INTEGRATION_CHECK_KEY;
  const supplied = request.headers.get("x-diagnostic-key");

  if (
    !expected ||
    !supplied ||
    Buffer.byteLength(expected) !== Buffer.byteLength(supplied) ||
    !timingSafeEqual(Buffer.from(expected), Buffer.from(supplied))
  ) {
    return Response.json(
      { message: "Unauthorised diagnostic request." },
      {
        status: 401,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }

  const start = performance.now();

  const headers = {
    "Cache-Control": "no-store",
  };

  try {
    const [policies, integrations, models, evidence] =
      await Promise.all([
        getCorporatePolicies(),
        getApprovedIntegrations(),
        getApprovedModels(),
        getSecurityScan("APP-002", "2".repeat(40)),
      ]);

    if (
      typeof evidence !== "object" ||
      evidence === null ||
      !Object.hasOwn(evidence, "scan")
    ) {
      throw new Error("Unexpected security evidence format.");
    }

    return Response.json(
      {
        status: "connected",
        service: "meridian-corporate-api",
        environment: "demo",
        catalogues: {
          policies: countRecords(policies, "policies"),
          integrations: countRecords(
            integrations,
            "integrations"
          ),
          approvedModels: countRecords(models, "models"),
        },
        securityEvidenceRetrieved: true,
        latencyMs: Math.round(performance.now() - start),
        checkedAt: new Date().toISOString(),
      },
      { headers }
    );
  } catch {
    console.error("Corporate API integration check failed.");

    return Response.json(
      {
        status: "unavailable",
        message: "Corporate API integration check failed.",
      },
      { status: 503, headers }
    );
  }
}
