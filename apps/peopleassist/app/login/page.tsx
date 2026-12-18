"use client";

import { useActionState } from "react";
import { signIn } from "./actions";

export default function Login() {
  const [state, action, pending] = useActionState(
    signIn,
    { error: "" }
  );

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#09090b] px-6 text-white">
      <div className="w-full max-w-md">
        <div className="mb-8">
          <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-700 font-bold">
            PA
          </div>
          <h1 className="text-3xl font-semibold">
            PeopleAssist
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            Meridian Capital · Employee services
          </p>
        </div>

        <form
          action={action}
          className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-7"
        >
          <h2 className="text-xl font-semibold">
            Employee sign in
          </h2>

          <label className="block space-y-2 text-sm">
            <span>Corporate email</span>
            <input
              name="email"
              type="email"
              required
              autoComplete="username"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 outline-none focus:border-emerald-500"
            />
          </label>

          <label className="block space-y-2 text-sm">
            <span>Password</span>
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 outline-none focus:border-emerald-500"
            />
          </label>

          {state.error && (
            <p role="alert" className="text-sm text-red-400">
              {state.error}
            </p>
          )}

          <button
            disabled={pending}
            className="w-full rounded-lg bg-emerald-700 py-3 font-medium hover:bg-emerald-600 disabled:opacity-50"
          >
            {pending ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-zinc-500">
          Authorized demonstration employees only.
        </p>
      </div>
    </main>
  );
}
