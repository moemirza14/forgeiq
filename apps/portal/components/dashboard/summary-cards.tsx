import type { Application } from "@/lib/applications";

export function SummaryCards({
  applications,
}: {
  applications: Application[];
}) {
  const metrics = [
    {
      label: "Total applications",
      value: applications.length,
      description: "Registered applications",
      color: "text-foreground",
    },
    {
      label: "Eligible",
      value: applications.filter(
        (app) => app.status === "eligible"
      ).length,
      description: "Eligible under sample policy",
      color: "text-success",
    },
    {
      label: "Pending review",
      value: applications.filter(
        (app) => app.status === "in_review"
      ).length,
      description: "Requires human approval",
      color: "text-warning",
    },
    {
      label: "Blocked",
      value: applications.filter(
        (app) => app.status === "blocked"
      ).length,
      description: "Prohibited by policy",
      color: "text-danger",
    },
  ];

  return (
    <section
      aria-label="Application statistics"
      className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
    >
      {metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-xl border border-border bg-surface p-5"
        >
          <p className="text-sm font-medium text-muted">
            {metric.label}
          </p>

          <p
            className={`mt-3 text-4xl font-semibold tracking-tight ${metric.color}`}
          >
            {metric.value}
          </p>

          <p className="mt-2 text-xs text-muted">
            {metric.description}
          </p>
        </div>
      ))}
    </section>
  );
}
