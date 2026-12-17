import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

import { validateEvidence } from "../lib/governance/schemas.ts";
import { evaluatePolicies } from "../lib/governance/policy-engine.ts";
import { DEMO_APPLICATION } from "../lib/governance/demo-application.ts";

function load(name) {
  return JSON.parse(
    readFileSync(
      new URL(
        "../../../services/corporate-api/data/" + name,
        import.meta.url
      ),
      "utf8"
    )
  );
}

const scan = load("security-scans.json").scans.find(
  item =>
    item.application_id === DEMO_APPLICATION.id &&
    item.commit_sha === DEMO_APPLICATION.commitSha
);

assert.ok(scan);

const evidence = validateEvidence({
  policies: load("policies.json"),
  integrations: load("integrations.json"),
  models: load("approved-models.json"),
  security: {
    environment: "demo",
    simulated: true,
    scan,
  },
}, DEMO_APPLICATION.id, DEMO_APPLICATION.commitSha);

function evaluate(input) {
  return evaluatePolicies(input, DEMO_APPLICATION);
}

function status(report, id) {
  return report.checks.find(check => check.id === id)?.status;
}

const baseline = evaluate(evidence);

assert.equal(baseline.checks.length, 10);
console.log("PASS | All ten policies evaluated");

assert.equal(baseline.decision, "blocked");
console.log("PASS | Unverified controls block deployment eligibility");

assert.equal(status(baseline, "GOV-007"), "passed");
console.log("PASS | Acceptable simulated security scan");

const unsafe = structuredClone(evidence);
unsafe.security.scan.sast.critical = 1;

assert.equal(status(evaluate(unsafe), "GOV-007"), "failed");
console.log("PASS | Critical vulnerability detected");

const secrets = structuredClone(evidence);
secrets.security.scan.secrets.detected = 1;

assert.equal(status(evaluate(secrets), "GOV-007"), "failed");
console.log("PASS | Exposed secret detected");

const prohibited = structuredClone(evidence);
prohibited.integrations.integrations.find(
  item => item.id === "INT-001"
).status = "prohibited";

assert.equal(status(evaluate(prohibited), "GOV-006"), "failed");
console.log("PASS | Prohibited integration rejected");

const restricted = structuredClone(evidence);
restricted.integrations.integrations.find(
  item => item.id === "INT-001"
).classification = "Restricted";

assert.equal(status(evaluate(restricted), "GOV-004"), "failed");
console.log("PASS | Restricted integration rejected");

const unsupported = structuredClone(evidence);
unsupported.policies.policy_version = "99.0.0";

assert.equal(evaluate(unsupported).decision, "blocked");
console.log("PASS | Unsupported policy version blocks eligibility");

assert.deepEqual(evaluate(evidence), baseline);
console.log("PASS | Deterministic and repeatable results");

console.log("\nResults: 9/9 passed");
