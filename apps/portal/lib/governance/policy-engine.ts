import type { GovernanceEvidence } from "./schemas";
import type { DEMO_APPLICATION } from "./demo-application";

type Status =
  | "passed"
  | "failed"
  | "unverified"
  | "approval_required";

type Check = {
  status: Status;
  reason: string;
};

export function evaluatePolicies(
  evidence: GovernanceEvidence,
  application: typeof DEMO_APPLICATION
) {
  const scan = evidence.security.scan;

  const requested = application.requestedIntegrations.map(
    id => evidence.integrations.integrations.find(
      item => item.id === id
    )
  );

  const missing = requested.some(item => !item);

  const restricted = requested.some(
    item => item?.classification === "Restricted"
  );

  const prohibited = requested.some(
    item => item?.status === "prohibited" ||
      item?.access === "none" ||
      item?.classification === "Restricted"
  );

  const needsApproval = requested.some(
    item => item?.approval_required ||
      item?.status === "controlled"
  );

  const scanPassed =
    scan.status === "passed" &&
    scan.sast.critical === 0 &&
    scan.sast.high === 0 &&
    scan.sca.critical === 0 &&
    scan.sca.high === 0 &&
    scan.secrets.detected === 0;

  const rules: Record<string, Check> = {
    "GOV-001": {
      status: "unverified",
      reason: "Employee ownership has not been verified.",
    },
    "GOV-002": {
      status: "unverified",
      reason: "Employee authentication has not been verified.",
    },
    "GOV-003": {
      status: "unverified",
      reason: "Public access restrictions have not been verified.",
    },
    "GOV-004": {
      status: restricted ? "failed" :
        missing ? "unverified" : "passed",
      reason: restricted
        ? "A restricted integration was requested."
        : missing
          ? "Integration evidence is incomplete."
          : "No restricted integration appears in the declared requests.",
    },
    "GOV-005": {
      status: "approval_required",
      reason: "Confidential data requires security and data-owner review.",
    },
    "GOV-006": {
      status: prohibited ? "failed" :
        missing ? "unverified" :
          needsApproval ? "approval_required" : "passed",
      reason: prohibited
        ? "A prohibited integration was requested."
        : missing
          ? "Integration evidence is incomplete."
          : needsApproval
            ? "A controlled integration requires approval."
            : "Declared integrations satisfy the catalogue rules.",
    },
    "GOV-007": {
      status: scanPassed ? "passed" : "failed",
      reason: scanPassed
        ? "Simulated scan meets the demo security thresholds."
        : "Simulated scan does not meet security thresholds.",
    },
    "GOV-008": {
      status: "unverified",
      reason: "Scan commit matches, but release approval is not recorded.",
    },
    "GOV-009": {
      status: "unverified",
      reason: "The assessor model is approved, but application-level AI compliance is not verified.",
    },
    "GOV-010": {
      status: "unverified",
      reason: "A persistent audit trail is not yet available.",
    },
  };

  const checks = evidence.policies.policies.map(policy => ({
    id: policy.id,
    name: policy.name,
    severity: policy.severity,
    enforcement: policy.enforcement,
    description: policy.description,
    ...(evidence.policies.policy_version === "1.0.0"
      ? rules[policy.id] ?? {
          status: "unverified" as const,
          reason: "No implemented rule for this policy.",
        }
      : {
          status: "unverified" as const,
          reason: "Unsupported policy catalogue version.",
        }),
  }));

  return {
    applicationId: application.id,
    policyVersion: evidence.policies.policy_version,
    commitSha: application.commitSha,
    securityEvidenceSimulated: true,
    decision: checks.every(check => check.status === "passed")
      ? "checks_passed" as const
      : "blocked" as const,
    checks,
  };
}

export type PolicyReport = ReturnType<typeof evaluatePolicies>;
