import { AppShell } from "@/components/layout/app-shell";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";
import { applications } from "@/lib/applications";

export default function Home() {
  return (
    <AppShell>
      <div className="space-y-8">
        <DashboardWorkspace
          initialApplications={applications}
        />

        <section className="rounded-xl border border-border bg-surface p-6">
          <p className="mb-2 text-xs font-medium tracking-wider text-muted">
            GOVERNANCE BY DESIGN
          </p>

          <h2 className="text-lg font-semibold">
            AI advises. Policy enforces. Humans approve.
          </h2>

          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted">
            ForgeIQ is designed to enable secure self-service
            application delivery while preserving centralised
            governance, application ownership and operational
            accountability.
          </p>

          <p className="mt-4 text-xs text-muted">
            Demonstration data only. Governance enforcement
            is not yet active.
          </p>
        </section>
      </div>
    </AppShell>
  );
}
