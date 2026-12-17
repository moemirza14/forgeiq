import { AssessmentPanel } from "./assessment-panel";
import type { Application } from "@/lib/applications";

export function ApplicationDetails({
  application,
  onClose,
}: {
  application: Application;
  onClose: () => void;
}) {
  const details = [
    {
      label: "Application ID",
      value: application.id,
    },
    {
      label: "Application owner",
      value: application.owner,
    },
    {
      label: "Department",
      value: application.department,
    },
    {
      label: "Framework",
      value: application.framework,
    },
    {
      label: "Declared data classification",
      value: application.dataClassification,
    },
    {
      label: "Risk level",
      value: application.risk,
    },
  ];

  return (
    <section
      aria-label="Application details"
      className="rounded-xl border border-border bg-surface p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium tracking-wider text-muted">
            APPLICATION DETAILS
          </p>

          <h2 className="text-2xl font-semibold tracking-tight">
            {application.name}
          </h2>

          <p className="mt-1 text-sm capitalize text-muted">
            {application.status.replaceAll("_", " ")}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover"
        >
          Close
        </button>
      </div>

      <dl className="mt-6 grid gap-6 border-y border-border py-6 sm:grid-cols-2 lg:grid-cols-3">
        {details.map((detail) => (
          <div key={detail.label}>
            <dt className="text-xs text-muted">
              {detail.label}
            </dt>

            <dd className="mt-1 text-sm font-medium">
              {detail.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6">
        <h3 className="text-sm font-semibold">
          Business purpose
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          {application.description}
        </p>
      </div>

      <div className="mt-6">
        <h3 className="text-sm font-semibold">
          Source repository
        </h3>

        <p className="mt-2 break-all font-mono text-xs text-muted">
          {application.repository ??
            "Not provided in demonstration fixture"}
        </p>
      </div>

      <div className="mt-6 rounded-lg border border-border bg-background p-5">
        <p className="text-xs font-medium tracking-wider text-muted">
          GOVERNANCE
        </p>

        <h3 className="mt-2 font-semibold">
          Application assessment
        </h3>

        <p className="mt-2 text-sm leading-6 text-muted">
          Corporate policies, security evidence and approval
          requirements will be evaluated through the
          ForgeIQ governance engine.
        </p>

        {application.id === "APP-002" ? (
          <AssessmentPanel />
        ) : (
          <div className="mt-4 rounded-md border border-border p-3 text-xs text-muted">
            Live assessment is currently available for
            the PeopleAssist demonstration application.
          </div>
        )}
      </div>
    </section>
  );
}
