"use client";

import { useEffect, useState } from "react";
import type { PolicyReport } from "@/lib/governance/policy-engine";

const statusStyles = {
  passed: "bg-success/10 text-success",
  failed: "bg-danger/10 text-danger",
  unverified: "bg-surface-hover text-muted",
  approval_required: "bg-warning/10 text-warning",
};

type SavedPolicyReport = PolicyReport & {
  savedAt: string;
};

export function PolicyPanel() {
  const [report, setReport] = useState<SavedPolicyReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [restoring, setRestoring] = useState(true);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreReport() {
      try {
        const response = await fetch("/api/policy-demo", {
          cache: "no-store",
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Report unavailable.");
        }

        const data = await response.json();
        setReport(data.report);
      } catch {
        if (!controller.signal.aborted) {
          setError("Unable to load saved policy results.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setRestoring(false);
        }
      }
    }

    void restoreReport();

    return () => controller.abort();
  }, []);

  async function runChecks() {
    setLoading(true);
    setError("");


    try {
      const response = await fetch("/api/policy-demo", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Policy evaluation unavailable.");
      }

      const data = await response.json();
      setReport(data.report);
    } catch {
      setError(
        "Unable to retrieve policy evidence. Deployment remains blocked."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold">
            Policy compliance
          </h3>
          <p className="mt-2 text-sm text-muted">
            Evaluate mandatory corporate governance controls.
          </p>
        </div>

        <button
          type="button"
          onClick={runChecks}
          disabled={loading || restoring}
          className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background disabled:opacity-40"
        >
          {restoring
            ? "Loading report..."
            : loading
              ? "Evaluating..."
              : "Run policy checks"}
        </button>
      </div>



      {error && (
        <p role="alert" className="rounded-lg border border-danger/30 bg-danger/10 p-4 text-sm text-danger">
          {error}
        </p>
      )}

      {report && (
        <>
          <div className="rounded-lg border border-danger/30 bg-danger/10 p-5">
            <h4 className="font-semibold text-danger">
              {report.decision === "blocked"
                ? "Deployment blocked"
                : "Policy checks passed"}
            </h4>

            <p className="mt-2 text-sm text-muted">
              Unverified controls, failed checks and outstanding
              approvals must be resolved before deployment.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            {(["passed", "failed", "unverified", "approval_required"] as const).map(
              status => (
                <div
                  key={status}
                  className="rounded-lg border border-border bg-background p-4"
                >
                  <p className="text-xs capitalize text-muted">
                    {status.replaceAll("_", " ")}
                  </p>
                  <p className="mt-2 text-2xl font-semibold">
                    {report.checks.filter(
                      check => check.status === status
                    ).length}
                  </p>
                </div>
              )
            )}
          </div>

          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border text-xs text-muted">
                <tr>
                  <th className="p-4">Policy</th>
                  <th className="p-4">Severity</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Evidence and decision</th>
                </tr>
              </thead>

              <tbody>
                {report.checks.map(check => (
                  <tr key={check.id} className="border-b border-border last:border-0">
                    <td className="p-4">
                      <p className="font-medium">{check.name}</p>
                      <p className="mt-1 font-mono text-xs text-muted">
                        {check.id}
                      </p>
                    </td>

                    <td className="p-4 capitalize">
                      {check.severity}
                    </td>

                    <td className="p-4">
                      <span className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs capitalize ${statusStyles[check.status]}`}>
                        {check.status.replaceAll("_", " ")}
                      </span>
                    </td>

                    <td className="p-4 text-muted">
                      {check.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-xs text-muted">
            Policy version: {report.policyVersion}
            {" · "}
            Commit: {report.commitSha.slice(0, 12)}
            {" · "}
            Simulated security evidence
            {" · "}
            Last saved: {new Date(report.savedAt).toLocaleString()}
          </p>
        </>
      )}
    </div>
  );
}
