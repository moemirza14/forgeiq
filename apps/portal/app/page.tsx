import { connection } from "next/server";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { AppShell } from "@/components/layout/app-shell";
import { DashboardWorkspace } from "@/components/dashboard/dashboard-workspace";
import { listApplications } from "@/lib/supabase/applications";

export default function Home() {
  return (
    <Suspense fallback={<p className="p-8">Verifying employee session...</p>}>
      <AuthenticatedDashboard />
    </Suspense>
  );
}

async function AuthenticatedDashboard() {
  await connection();

  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }

  const applications = await listApplications();

  return (
    <AppShell profile={profile}>
      <div className="space-y-8">
        <DashboardWorkspace
          initialApplications={applications}
          registrationIdentity={
            profile.role === "citizen_developer"
              ? {
                  name: profile.full_name,
                  department: profile.department,
                }
              : null
          }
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
