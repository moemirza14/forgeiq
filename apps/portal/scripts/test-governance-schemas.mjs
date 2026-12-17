import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  PolicyCatalogueSchema,
  IntegrationCatalogueSchema,
  SecurityEvidenceSchema,
  ModelCatalogueSchema,
} from "../lib/governance/schemas.ts";

function load(filename) {
  return JSON.parse(
    readFileSync(
      new URL(
        `../../../services/corporate-api/data/${filename}`,
        import.meta.url
      ),
      "utf8"
    )
  );
}

const policies = load("policies.json");
const integrations = load("integrations.json");
const models = load("approved-models.json");
const scans = load("security-scans.json");

const evidence = {
  environment: "demo",
  simulated: true,
  scan: scans.scans[1],
};

const tests = [
  {
    name: "Valid policy catalogue",
    schema: PolicyCatalogueSchema,
    data: policies,
    expected: true,
  },
  {
    name: "Valid integration catalogue",
    schema: IntegrationCatalogueSchema,
    data: integrations,
    expected: true,
  },
  {
    name: "Valid security evidence",
    schema: SecurityEvidenceSchema,
    data: evidence,
    expected: true,
  },
  {
    name: "Valid AI model catalogue",
    schema: ModelCatalogueSchema,
    data: models,
    expected: true,
  },
  {
    name: "Empty policy catalogue rejected",
    schema: PolicyCatalogueSchema,
    data: { ...policies, policies: [] },
    expected: false,
  },
  {
    name: "Invalid integration status rejected",
    schema: IntegrationCatalogueSchema,
    data: {
      ...integrations,
      integrations: [
        {
          ...integrations.integrations[0],
          status: "unknown",
        },
      ],
    },
    expected: false,
  },
  {
    name: "Missing security scan rejected",
    schema: SecurityEvidenceSchema,
    data: { environment: "demo", simulated: true },
    expected: false,
  },
  {
    name: "Invalid commit SHA rejected",
    schema: SecurityEvidenceSchema,
    data: {
      ...evidence,
      scan: { ...evidence.scan, commit_sha: "invalid" },
    },
    expected: false,
  },
  {
    name: "Negative vulnerability count rejected",
    schema: SecurityEvidenceSchema,
    data: {
      ...evidence,
      scan: {
        ...evidence.scan,
        sast: { ...evidence.scan.sast, critical: -1 },
      },
    },
    expected: false,
  },
  {
    name: "Missing AI model catalogue rejected",
    schema: ModelCatalogueSchema,
    data: {},
    expected: false,
  },
  {
    name: "Empty approved model list rejected",
    schema: ModelCatalogueSchema,
    data: { ...models, models: [] },
    expected: false,
  },
  {
    name: "Unexpected inference provider rejected",
    schema: ModelCatalogueSchema,
    data: {
      ...models,
      inference_provider: "Unknown provider",
    },
    expected: false,
  },
];

let passed = 0;

for (const test of tests) {
  const result = test.schema.safeParse(test.data);

  try {
    assert.equal(result.success, test.expected);
    console.log(`PASS | ${test.name}`);
    passed++;
  } catch {
    console.error(`FAIL | ${test.name}`);

    if (!result.success) {
      console.error(result.error.issues);
    }
  }
}

console.log(`\nResults: ${passed}/${tests.length} passed`);

if (passed !== tests.length) {
  process.exitCode = 1;
}
