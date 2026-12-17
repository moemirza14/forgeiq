import "server-only";

import { createClient } from "@supabase/supabase-js";
import type { PolicyReport } from "@/lib/governance/policy-engine";

export async function savePolicyReport(
  profileId: string,
  report: PolicyReport
) {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    process.env.SUPABASE_URL;

  const key = process.env.SUPABASE_SECRET_KEY;

  if (!url || !key) {
    throw new Error("Report writer configuration missing.");
  }

  const supabase = createClient(url, key, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });

  const { data, error } = await supabase
    .from("governance_reports")
    .upsert(
      {
        application_id: report.applicationId,
        commit_sha: report.commitSha,
        report_type: "policy",
        status: "completed",
        payload: report,
        requested_by: profileId,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "application_id,commit_sha,report_type",
      }
    )
    .select("updated_at")
    .single();

  if (error || !data) {
    throw new Error("Unable to persist policy report.");
  }

  return {
    ...report,
    savedAt: data.updated_at,
  };
}
