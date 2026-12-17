"use client";

import { useState, type FormEvent } from "react";
import type { Application } from "@/lib/applications";
import { registerApplication } from "@/app/actions/applications";

const fieldStyle =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-muted";

export function RegistrationForm({
  onRegister,
  onCancel,
  identity,
}: {
  onRegister: (application: Application) => void;
  onCancel: () => void;
  identity: { name: string; department: string };
}) {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);

    try {
      const result = await registerApplication(
        new FormData(event.currentTarget)
      );

      if (result.application) {
        onRegister(result.application);
      } else {
        setError(result.error ?? "Registration failed.");
      }
    } catch {
      setError("Registration temporarily unavailable.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6">
      <h2 className="text-xl font-semibold">
        Register application
      </h2>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Application name</span>
            <input name="name" required maxLength={80}
              placeholder="Employee onboarding tracker"
              className={fieldStyle} />
          </label>

          <label className="space-y-2 text-sm">
            <span>Data classification</span>
            <select name="classification" className={fieldStyle}>
              <option>Internal</option>
              <option>Confidential</option>
              <option>Restricted</option>
            </select>
          </label>

          <label className="space-y-2 text-sm">
            <span>Application owner</span>
            <input value={identity.name} readOnly
              className={`${fieldStyle} text-muted`} />
          </label>

          <label className="space-y-2 text-sm">
            <span>Department</span>
            <input value={identity.department} readOnly
              className={`${fieldStyle} text-muted`} />
          </label>
        </div>

        <label className="block space-y-2 text-sm">
          <span>Source repository</span>
          <input name="repository" type="url" required
            maxLength={300}
            placeholder="https://github.com/organisation/repository"
            className={fieldStyle} />
        </label>

        <label className="block space-y-2 text-sm">
          <span>Business purpose</span>
          <textarea name="description" required maxLength={1000}
            rows={4} className={fieldStyle} />
        </label>

        {error && (
          <p role="alert" className="text-sm text-danger">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onCancel}
            disabled={pending}
            className="rounded-lg border border-border px-4 py-2 text-sm">
            Cancel
          </button>

          <button type="submit" disabled={pending}
            className="rounded-lg bg-foreground px-4 py-2 text-sm font-medium text-background disabled:opacity-50">
            {pending ? "Saving..." : "Register application"}
          </button>
        </div>
      </form>
    </section>
  );
}
