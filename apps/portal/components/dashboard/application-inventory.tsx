import type {
  Application,
  ApplicationStatus,
  RiskLevel,
} from "@/lib/applications";

const riskStyles: Record<RiskLevel, string> = {
  unassessed: "border-border bg-surface-hover text-muted",
  low: "border-success/20 bg-success/10 text-success",
  medium: "border-warning/20 bg-warning/10 text-warning",
  prohibited: "border-danger/20 bg-danger/10 text-danger",
};

const statusLabels: Record<ApplicationStatus, string> = {
  draft: "Draft",
  submitted: "Submitted",
  assessing: "Assessing",
  eligible: "Eligible",
  in_review: "In review",
  approved: "Approved",
  blocked: "Blocked",
  deployed: "Deployed",
};

const statusStyles: Record<ApplicationStatus, string> = {
  draft: "text-muted",
  submitted: "text-info",
  assessing: "text-info",
  eligible: "text-success",
  in_review: "text-warning",
  approved: "text-success",
  blocked: "text-danger",
  deployed: "text-success",
};

export function ApplicationInventory({
  applications,
  onSelect,
}: {
  applications: Application[];
  onSelect: (application: Application) => void;
}) {
  return (
    <section className="overflow-hidden rounded-xl border border-border bg-surface">
      <div className="border-b border-border p-6">
        <h2 className="text-lg font-semibold">
          Application inventory
        </h2>

        <p className="mt-1 text-sm text-muted">
          Track application ownership, risk and governance status.
        </p>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-border text-xs text-muted">
            <tr>
              <th scope="col" className="px-6 py-4 font-medium">
                Application
              </th>
              <th scope="col" className="px-6 py-4 font-medium">
                Department
              </th>
              <th scope="col" className="px-6 py-4 font-medium">
                Owner
              </th>
              <th scope="col" className="px-6 py-4 font-medium">
                Risk level
              </th>
              <th scope="col" className="px-6 py-4 font-medium">
                Status
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-border">
            {applications.map((app) => (
              <tr
                key={app.id}
                className="transition-colors hover:bg-surface-hover/50"
              >
                <td className="px-6 py-5">
                  <button
                    type="button"
                    onClick={() => onSelect(app)}
                    className="whitespace-nowrap text-left font-medium hover:underline focus-visible:underline"
                  >
                    {app.name}
                  </button>
                  <p className="mt-1 text-xs text-muted">
                    {app.id} · {app.framework}
                  </p>
                </td>

                <td className="px-6 py-5 text-muted">
                  {app.department}
                </td>

                <td className="whitespace-nowrap px-6 py-5 text-muted">
                  {app.owner}
                </td>

                <td className="px-6 py-5">
                  <span
                    className={`rounded-full border px-2.5 py-1 text-xs font-medium capitalize ${riskStyles[app.risk]}`}
                  >
                    {app.risk}
                  </span>
                </td>

                <td className="whitespace-nowrap px-6 py-5">
                  <span
                    className={`flex items-center gap-2 ${statusStyles[app.status]}`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-current"
                    />
                    {statusLabels[app.status]}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {applications.length === 0 && (
          <p className="p-8 text-center text-sm text-muted">
            No applications have been registered.
          </p>
        )}
      </div>

      <div className="border-t border-border px-6 py-4 text-xs text-muted">
        Showing {applications.length} demo application records
      </div>
    </section>
  );
}
