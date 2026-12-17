import "server-only";

import {
  getCorporatePolicies,
  getApprovedIntegrations,
  getApprovedModels,
  getSecurityScan,
} from "@/lib/corporate-api";

import {
  validateEvidence,
  type GovernanceEvidence,
} from "@/lib/governance/schemas";

export async function collectGovernanceEvidence(
  applicationId: string,
  commitSha: string
): Promise<GovernanceEvidence> {
  if (!/^APP-[A-Z0-9-]+$/.test(applicationId)) {
    throw new Error("Invalid application identifier.");
  }

  if (!/^[a-fA-F0-9]{40}$/.test(commitSha)) {
    throw new Error("Invalid commit SHA.");
  }

  const [policies, integrations, security, models] =
    await Promise.all([
      getCorporatePolicies(),
      getApprovedIntegrations(),
      getSecurityScan(applicationId, commitSha),
      getApprovedModels(),
    ]);

  return validateEvidence(
    {
      policies,
      integrations,
      security,
      models,
    },
    applicationId,
    commitSha
  );
}
