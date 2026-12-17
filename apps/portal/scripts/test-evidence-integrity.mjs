import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import {
  validateEvidence,
  resolveApprovedModel,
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

const raw = {
  policies: load("policies.json"),
  integrations: load("integrations.json"),
  models: load("approved-models.json"),
  security: {
    environment: "demo",
    simulated: true,
    scan: load("security-scans.json").scans[1],
  },
};

const appId = "APP-002";
const sha = "2".repeat(40);

const evidence = validateEvidence(raw, appId, sha);

assert.equal(evidence.security.scan.application_id, appId);
console.log("PASS | Valid evidence accepted");

assert.throws(
  () => validateEvidence(raw, "APP-001", sha),
  /identity mismatch/
);
console.log("PASS | Wrong application rejected");

assert.throws(
  () => validateEvidence(raw, appId, "9".repeat(40)),
  /identity mismatch/
);
console.log("PASS | Wrong commit SHA rejected");

const missingPolicy = structuredClone(raw);
missingPolicy.policies.policies.pop();

assert.throws(
  () => validateEvidence(missingPolicy, appId, sha),
  /Required policy missing/
);
console.log("PASS | Missing policy rejected");

const duplicatePolicy = structuredClone(raw);
duplicatePolicy.policies.policies.push(
  duplicatePolicy.policies.policies[0]
);

assert.throws(
  () => validateEvidence(duplicatePolicy, appId, sha),
  /Duplicate IDs/
);
console.log("PASS | Duplicate policy rejected");

const approved = resolveApprovedModel(
  evidence.models,
  "Internal"
);

assert.equal(approved.providerModel, "gpt-6.1-terra");
console.log("PASS | Approved model authorised");

const unapproved = structuredClone(evidence.models);
unapproved.default_model = "openai/gpt-6.3-astra";

assert.throws(
  () => resolveApprovedModel(unapproved, "Internal"),
  /No authorised model/
);
console.log("PASS | Unapproved model rejected");

assert.throws(
  () => resolveApprovedModel(evidence.models, "Restricted"),
  /Only Internal/
);
console.log("PASS | Restricted AI input rejected");

assert.throws(
  () => resolveApprovedModel(evidence.models, "Confidential"),
  /Only Internal/
);
console.log("PASS | Confidential AI input rejected");

const prohibited = structuredClone(evidence.models);
prohibited.models[0].status = "prohibited";

assert.throws(
  () => resolveApprovedModel(prohibited, "Internal"),
  /No authorised model/
);
console.log("PASS | Prohibited model rejected");

console.log("\nResults: 10/10 passed");
