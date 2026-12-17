import { z } from "zod";

const NonEmptyString = z.string().trim().min(1);

export const DataClassificationSchema = z.enum([
  "Internal",
  "Confidential",
  "Restricted",
]);

// Corporate governance policies

export const PolicySchema = z.object({
  id: z.string().regex(/^GOV-\d{3}$/),
  name: NonEmptyString,
  category: NonEmptyString,
  severity: z.enum([
    "low",
    "medium",
    "high",
    "critical",
  ]),
  enforcement: z.enum([
    "mandatory",
    "block",
    "human_approval",
  ]),
  description: NonEmptyString,
});

export const PolicyCatalogueSchema = z.object({
  organisation: NonEmptyString,
  policy_version: NonEmptyString,
  environment: z.literal("demo"),
  policies: z.array(PolicySchema).min(1),
});

// Corporate integration catalogue

export const IntegrationSchema = z.object({
  id: z.string().regex(/^INT-\d{3}$/),
  name: NonEmptyString,
  department: NonEmptyString,
  description: NonEmptyString,
  access: z.enum(["read_only", "none"]),
  classification: DataClassificationSchema,
  status: z.enum([
    "permitted",
    "controlled",
    "prohibited",
  ]),
  approval_required: z.boolean(),
});

export const IntegrationCatalogueSchema = z.object({
  organisation: NonEmptyString,
  catalogue_version: NonEmptyString,
  environment: z.literal("demo"),
  integrations: z.array(IntegrationSchema).min(1),
});

// Version-specific security evidence

const VulnerabilityCountsSchema = z.object({
  critical: z.number().int().nonnegative(),
  high: z.number().int().nonnegative(),
  medium: z.number().int().nonnegative(),
  low: z.number().int().nonnegative(),
});

export const SecurityScanSchema = z.object({
  scan_id: NonEmptyString,
  application_id: NonEmptyString,
  commit_sha: z.string().regex(/^[a-f0-9]{40}$/),
  provider: NonEmptyString,
  status: z.enum(["passed", "failed"]),
  sast: VulnerabilityCountsSchema,
  sca: VulnerabilityCountsSchema,
  secrets: z.object({
    detected: z.number().int().nonnegative(),
  }),
});

export const SecurityEvidenceSchema = z.object({
  environment: z.literal("demo"),
  simulated: z.literal(true),
  scan: SecurityScanSchema,
});

// Approved AI models

export const ApprovedModelSchema = z.object({
  id: NonEmptyString,
  name: NonEmptyString,
  provider: NonEmptyString,
  status: z.enum(["approved", "prohibited"]),
  allowed_classifications:
    z.array(DataClassificationSchema),
  allowed_use_cases: z.array(NonEmptyString),
  description: NonEmptyString,
});

export const ModelCatalogueSchema = z.object({
  organisation: NonEmptyString,
  catalogue_version: NonEmptyString,
  environment: z.literal("demo"),
  default_model: NonEmptyString,
  inference_provider: z.literal("OpenAI direct"),
  default_policy: z.literal("deny"),
  models: z.array(ApprovedModelSchema).min(1),
  restrictions: z.array(NonEmptyString).min(1),
});

// TypeScript types derived from runtime schemas

export type PolicyCatalogue = z.infer<
  typeof PolicyCatalogueSchema
>;

export type IntegrationCatalogue = z.infer<
  typeof IntegrationCatalogueSchema
>;

export type SecurityEvidence = z.infer<
  typeof SecurityEvidenceSchema
>;

export type ModelCatalogue = z.infer<
  typeof ModelCatalogueSchema
>;

// Evidence integrity and completeness

const REQUIRED_POLICY_IDS = [
  "GOV-001",
  "GOV-002",
  "GOV-003",
  "GOV-004",
  "GOV-005",
  "GOV-006",
  "GOV-007",
  "GOV-008",
  "GOV-009",
  "GOV-010",
];

function requireUniqueIds(ids: string[], label: string) {
  if (new Set(ids).size !== ids.length) {
    throw new Error(`Duplicate IDs in ${label}.`);
  }
}

export function validateEvidence(
  raw: {
    policies: unknown;
    integrations: unknown;
    security: unknown;
    models: unknown;
  },
  applicationId: string,
  commitSha: string
) {
  const policies = PolicyCatalogueSchema.parse(raw.policies);
  const integrations =
    IntegrationCatalogueSchema.parse(raw.integrations);
  const security = SecurityEvidenceSchema.parse(raw.security);
  const models = ModelCatalogueSchema.parse(raw.models);

  if (
    policies.organisation !== "Meridian Capital" ||
    integrations.organisation !== policies.organisation ||
    models.organisation !== policies.organisation
  ) {
    throw new Error("Corporate organisation mismatch.");
  }

  if (
    security.scan.application_id !== applicationId ||
    security.scan.commit_sha !== commitSha.toLowerCase()
  ) {
    throw new Error("Security evidence identity mismatch.");
  }

  const policyIds = policies.policies.map(policy => policy.id);

  requireUniqueIds(policyIds, "policy catalogue");
  requireUniqueIds(
    integrations.integrations.map(item => item.id),
    "integration catalogue"
  );
  requireUniqueIds(
    models.models.map(model => model.id),
    "model catalogue"
  );

  for (const id of REQUIRED_POLICY_IDS) {
    if (!policyIds.includes(id)) {
      throw new Error(`Required policy missing: ${id}`);
    }
  }

  return {
    policies,
    integrations,
    security,
    models,
  };
}

// Runtime AI model authorisation

export function resolveApprovedModel(
  catalogue: ModelCatalogue,
  inputClassification: z.infer<typeof DataClassificationSchema>
) {
  if (inputClassification !== "Internal") {
    throw new Error(
      "Only Internal synthetic AI inputs are permitted."
    );
  }

  const model = catalogue.models.find(
    item => item.id === catalogue.default_model
  );

  if (
    !model ||
    model.status !== "approved" ||
    model.provider !== "OpenAI" ||
    model.id !== "openai/gpt-6.1-terra" ||
    !model.allowed_classifications.includes(inputClassification) ||
    !model.allowed_use_cases.includes("governance_assessment")
  ) {
    throw new Error(
      "No authorised model for governance assessment."
    );
  }

  return {
    catalogueId: model.id,
    providerModel: model.id.slice("openai/".length),
  };
}

export type GovernanceEvidence = ReturnType<
  typeof validateEvidence
>;
