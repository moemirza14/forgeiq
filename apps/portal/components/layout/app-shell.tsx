import { signOut } from "@/app/login/actions";
import type { ReactNode } from "react";

const navigation = [
  "Overview",
  "Applications",
  "Approvals",
  "Deployments",
  "Policies",
  "Audit trail",
];

export function AppShell({
  children,
  profile,
}: {
  children: ReactNode;
  profile: {
    full_name: string;
    department: string;
    role: string;
  };
}) {
  return (
    <div className="min-h-screen bg-background text-foreground lg:flex">

      {/* Shared workspace sidebar */}
      <aside className="w-full border-b border-border bg-background lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">

        {/* Brand */}
        <div className="flex items-center gap-3 border-b border-border px-6 py-6">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-foreground font-bold text-background">
            F
          </div>
          <div>
            <div className="text-lg font-semibold tracking-tight">
              ForgeIQ
            </div>
            <div className="text-xs text-muted">
              Meridian Capital
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav aria-label="Workspace" className="flex-1 p-4">
          <p className="mb-3 px-3 text-xs font-medium tracking-wider text-muted">
            WORKSPACE
          </p>

          <div className="flex flex-wrap gap-1 lg:flex-col">
            {navigation.map((item) => (
              <div
                key={item}
                aria-current={
                  item === "Overview" ? "page" : undefined
                }
                className={`rounded-md px-3 py-2.5 text-sm ${
                  item === "Overview"
                    ? "bg-surface-hover font-medium text-foreground"
                    : "text-muted"
                }`}
              >
                {item}
                {item !== "Overview" && (
                  <span className="ml-2 text-[10px] opacity-60">
                    Soon
                  </span>
                )}
              </div>
            ))}
          </div>
        </nav>

        {/* Workspace information */}
        <div className="border-t border-border p-5">
          <p className="text-sm font-medium">
            Demo workspace
          </p>
          <p className="mt-1 text-xs text-muted">
            Governed application delivery
          </p>
        </div>
      </aside>

      {/* Main application area */}
      <div className="min-w-0 flex-1">
        <header className="flex h-16 items-center justify-between border-b border-border px-6">
          <div className="text-sm text-muted">
            Workspace
            <span className="mx-2">/</span>
            <span className="text-foreground">
              Overview
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{profile.full_name}</p>
              <p className="text-xs capitalize text-muted">
                {profile.role.replaceAll("_", " ")}
              </p>
            </div>
            <form action={signOut}>
              <button type="submit" className="rounded-lg border border-border px-3 py-2 text-xs hover:bg-surface-hover">
                Sign out
              </button>
            </form>
          </div>
        </header>

        <main className="w-full max-w-[1600px] p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
