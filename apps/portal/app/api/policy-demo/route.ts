import { collectGovernanceEvidence } from "@/lib/governance/evidence";
import { DEMO_APPLICATION } from "@/lib/governance/demo-application";
import { evaluatePolicies } from "@/lib/governance/policy-engine";

export async function POST(request: Request) {
  const headers = { "Cache-Control": "no-store" };

  if (
    process.env.NODE_ENV !== "development" ||
    process.env.FORGEIQ_LOCAL_UI_DEMO !== "1" ||
    request.headers.get("host") !== "127.0.0.1:3001" ||
    request.headers.get("origin") !== "http://127.0.0.1:3001"
  ) {
    return Response.json(
      { message: "Local demonstration access only." },
      { status: 403, headers }
    );
  }

  try {
    const evidence = await collectGovernanceEvidence(
      DEMO_APPLICATION.id,
      DEMO_APPLICATION.commitSha
    );

    return Response.json(
      evaluatePolicies(evidence, DEMO_APPLICATION),
      { headers }
    );
  } catch {
    console.error("Policy evaluation failed.");

    return Response.json(
      {
        message: "Evidence unavailable. Deployment remains blocked.",
      },
      { status: 503, headers }
    );
  }
}
