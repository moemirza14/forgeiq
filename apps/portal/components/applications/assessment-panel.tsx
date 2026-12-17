"use client";

import { useState } from "react";
import type { Assessment } from "@/lib/governance/assessment-schema";

type AssessmentResult = {
  applicationId: string;
  model: string;
  policyVersion: string;
  modelCatalogueVersion: string;
  securityEvidenceSimulated: boolean;
  assessment: Assessment;
  metrics: {
    inferenceLatencyMs: number;
    totalLatencyMs: number;
    totalTokens?: number;
  };
  assessedAt: string;
};

export function AssessmentPanel() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] =
    useState<AssessmentResult | null>(null);

  async function runAssessment() {
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/assessment-demo", {
        method: "POST",
        cache: "no-store",
      });

      if (!response.ok) {
        throw new Error(
          `Assessment unavailable (HTTP ${response.status}).`
        );
      }

      const data: AssessmentResult = await response.json();
      setResult(data);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Assessment failed."
      );
    } finally {
      setLoading(false);
    }
  }

  const findings = result?.assessment.findings ?? [];

  const critical = findings.filter(
    finding => finding.severity === "critical"
  ).length;

  const high = findings.filter(
    finding => finding.severity === "high"
  ).length;

  const localDemo = process.env.NODE_ENV === "development";

  return (
    <div className="mt-4 space-y-5">

      <div className="rounded-lg border border-border p-4">
        <p className="text-sm font-medium">
          Evidence-grounded AI assessment
        </p>

        <p className="mt-2 text-xs leading-5 text-muted">
          Evaluates corporate policies, integration permissions
          and simulated security evidence. AI recommendations
          do not authorise deployment.
        </p>

        <button
          type="button"
          disabled={loading || !localDemo}
          onClick={runAssessment}
          className="mt-4 rounded-lg bg-foreground px-4 py-3
          text-sm font-medium text-background
          hover:opacity-90 disabled:opacity-50"
        >
          {loading
            ? "Assessing application..."
            : "Run governance assessment"}
        </button>

        {!localDemo && (
          <p className="mt-3 text-xs text-muted">
            Live inference is currently restricted to the
            local development demonstration.
          </p>
        )}

        {loading && (
          <div role="status" className="mt-4 text-sm text-muted">
            Collecting corporate evidence and generating
            governance findings. This may take around 30 seconds.
          </div>
        )}

        {error && (
          <div role="alert"
            className="mt-4 rounded-lg border border-danger/30
            bg-danger/10 p-3 text-sm text-danger">
            {error}
            <p className="mt-1 text-xs">
              Check the corporate API and retry.
            </p>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-5">

          <div role="status" className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-success" />
            <p className="text-sm font-medium text-success">
              Assessment completed
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {[
              ["Total findings", findings.length, "text-foreground"],
              ["Critical", critical, "text-danger"],
              ["High", high, "text-warning"],
            ].map(([label, value, colour]) => (
              <div key={label}
                className="rounded-lg border border-border
                bg-surface p-4">
                <p className="text-xs text-muted">{label}</p>
                <p className={`mt-2 text-3xl font-semibold ${colour}`}>
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border p-4">
            <h4 className="font-semibold">Executive summary</h4>
            <p className="mt-2 text-sm leading-6 text-muted">
              {result.assessment.summary}
            </p>
          </div>

          <h4 className="font-semibold">Policy findings</h4>

          {findings.map((finding, index) => (
            <div
              key={`${finding.policyId}-${index}`}
              className="rounded-lg border border-border
              bg-surface p-4"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs text-muted">
                  {finding.policyId}
                </span>

                <span className={`rounded-full px-3 py-1
                  text-xs font-medium uppercase ${
                  finding.severity === "critical"
                    ? "bg-danger/10 text-danger"
                    : finding.severity === "high"
                    ? "bg-warning/10 text-warning"
                    : "bg-surface-hover text-muted"
                }`}>
                  {finding.severity}
                </span>
              </div>

              <h5 className="mt-3 font-semibold">
                {finding.title}
              </h5>

              <p className="mt-2 text-sm leading-6 text-muted">
                {finding.observation}
              </p>

              <div className="mt-3 rounded-md bg-background p-3">
                <p className="text-xs font-semibold">
                  Recommended remediation
                </p>
                <p className="mt-1 text-sm leading-6 text-muted">
                  {finding.recommendation}
                </p>
              </div>

              <div className="mt-3 flex flex-wrap gap-2">
                {finding.evidenceRefs.map((ref, index) => (
                  <span key={`${ref}-${index}`}
                    className="rounded border border-border
                    px-2 py-1 font-mono text-xs text-muted">
                    {ref}
                  </span>
                ))}
              </div>
            </div>
          ))}

          <div className="rounded-lg border border-warning/30
            bg-warning/5 p-4">
            <h4 className="text-sm font-semibold text-warning">
              Assessment limitations
            </h4>
            <ul className="mt-2 list-disc space-y-2
              pl-4 text-sm text-muted">
              {result.assessment.limitations.map((item, index) => (
                <li key={index}>{item}</li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 rounded-lg border
            border-border p-4 sm:grid-cols-2">

            {[
              ["AI model", result.model],
              ["Policy version", result.policyVersion],
              ["Model catalogue", result.modelCatalogueVersion],
              ["Security evidence",
                result.securityEvidenceSimulated
                  ? "Simulated" : "Not simulated"],
              ["Assessment time",
                `${(result.metrics.totalLatencyMs / 1000).toFixed(1)}s`],
              ["Token usage",
                result.metrics.totalTokens ?? "Unavailable"],
            ].map(([label, value]) => (
              <div key={label}>
                <p className="text-xs text-muted">{label}</p>
                <p className="mt-1 break-all text-sm font-medium">
                  {value}
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg border border-border p-4">
            <h4 className="font-semibold">Deployment readiness</h4>
            <p className="mt-2 text-sm text-muted">
              Advisory assessment only. Policy enforcement,
              verified evidence and human approval are required.
            </p>
            <button disabled
              className="mt-4 rounded-lg border border-border
              px-4 py-2 text-sm text-muted opacity-50">
              Deploy to Vercel — unavailable
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
