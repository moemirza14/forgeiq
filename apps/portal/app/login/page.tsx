"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export default function LoginPage() {
  const [state, action, pending] = useActionState(
    signIn,
    { error: "" }
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-background px-6">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold tracking-tight">
            ForgeIQ
          </h1>

          <p className="mt-2 text-sm text-muted">
            Meridian Capital · Application governance
          </p>
        </div>

        <div className="rounded-xl border border-border bg-surface p-8">
          <h2 className="text-xl font-semibold">
            Employee sign in
          </h2>

          <form action={action} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="email"
                className="text-sm font-medium"
              >
                Corporate email
              </label>

              <input
                id="email"
                name="email"
                type="email"
                autoComplete="username"
                required
                className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-muted"
                placeholder="employee@meridian.example"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="text-sm font-medium"
              >
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                className="mt-2 w-full rounded-lg border border-border bg-background px-3 py-3 text-sm outline-none focus:border-muted"
              />
            </div>

            {state.error && (
              <p role="alert" className="rounded-lg bg-danger/10 p-3 text-sm text-danger">
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-foreground px-4 py-3 text-sm font-medium text-background disabled:opacity-50"
            >
              {pending ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </div>

        <p className="mt-6 text-center text-xs text-muted">
          Access is restricted to authorized employees.
          Synthetic demonstration environment.
        </p>
      </div>
    </main>
  );
}
