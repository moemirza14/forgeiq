import { collectGovernanceEvidence } from "@/lib/governance/evidence";
import { DEMO_APPLICATION } from "@/lib/governance/demo-application";
import { evaluatePolicies } from "@/lib/governance/policy-engine";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { createClient } from "@/lib/supabase/server";
import { savePolicyReport } from "@/lib/supabase/governance-reports";

const headers = { "Cache-Control": "no-store" };

function reply(body: object, status = 200) {
  return Response.json(body, { status, headers });
}

async function verifyAccess() {
  const profile = await getCurrentProfile();

  if (!profile) {
    return {
      ok: false as const,
      response: reply({ message: "Authentication required." }, 401),
    };
  }

  if (
    ![
      "citizen_developer",
      "security_reviewer",
      "platform_engineer",
    ].includes(profile.role)
  ) {
    return {
      ok: false as const,
      response: reply({ message: "Access denied." }, 403),
    };
  }

  const supabase = await createClient();

  // This query uses the employee's session and RLS,
  // not the privileged report writer.
  const { data, error } = await supabase
    .from("applications")
    .select("id")
    .eq("id", DEMO_APPLICATION.id)
    .maybeSingle();

  if (error) {
    throw new Error("Application access verification failed.");
  }

  if (!data) {
    return {
      ok: false as const,
      response: reply({ message: "Application access denied." }, 403),
    };
  }

  return {
    ok: true as const,
    profile,
    supabase,
  };
}

// Retrieve the last saved report.
export async function GET() {
  try {
    const access = await verifyAccess();

    if (!access.ok) {
      return access.response;
    }

    const { data, error } = await access.supabase
      .from("governance_reports")
      .select("payload, updated_at")
      .eq("application_id", DEMO_APPLICATION.id)
      .eq("commit_sha", DEMO_APPLICATION.commitSha)
      .eq("report_type", "policy")
      .eq("status", "completed")
      .maybeSingle();

    if (error) {
      throw new Error("Report retrieval failed.");
    }

    return reply({
      report: data
        ? { ...data.payload, savedAt: data.updated_at }
        : null,
    });
  } catch {
    console.error("Policy report retrieval failed.");

    return reply({ message: "Report unavailable." }, 503);
  }
}

// Evaluate fresh evidence and persist the result.
export async function POST(request: Request) {
  const allowedOrigin =
    process.env.NODE_ENV === "development"
      ? "http://127.0.0.1:3001"
      : "https://forgeiq-portal.vercel.app";

  if (request.headers.get("origin") !== allowedOrigin) {
    return reply({ message: "Request origin denied." }, 403);
  }

  try {
    const access = await verifyAccess();

    if (!access.ok) {
      return access.response;
    }

    const evidence = await collectGovernanceEvidence(
      DEMO_APPLICATION.id,
      DEMO_APPLICATION.commitSha
    );

    const report = evaluatePolicies(evidence, DEMO_APPLICATION);

    const savedReport = await savePolicyReport(
      access.profile.id,
      report
    );

    return reply({ report: savedReport });
  } catch {
    console.error("Policy evaluation or persistence failed.");

    return reply(
      {
        message: "Policy evaluation unavailable. Deployment remains blocked.",
      },
      503
    );
  }
}
