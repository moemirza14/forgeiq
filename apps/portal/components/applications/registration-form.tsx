"use client";

import { useState, type FormEvent } from "react";
import type {
  Application,
  Department,
} from "@/lib/applications";

const departments: Department[] = [
  "HR",
  "Finance",
  "Legal",
  "Operations",
  "Investment",
];

const fieldStyle =
  "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm outline-none focus:border-muted";

export function RegistrationForm({
  onRegister,
  onCancel,
}: {
  onRegister: (application: Application) => void;
  onCancel: () => void;
}) {
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    const data = new FormData(event.currentTarget);

    const name = String(data.get("name") ?? "").trim();
    const owner = String(data.get("owner") ?? "").trim();
    const description = String(
      data.get("description") ?? ""
    ).trim();
    const repository = String(
      data.get("repository") ?? ""
    ).trim();

    if (!name || !owner || !description || !repository) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      const url = new URL(repository);

      if (
        url.origin !== "https://github.com" ||
        url.username ||
        url.password ||
        url.search ||
        url.hash ||
        !/^\/[\w.-]+\/[\w.-]+\/?$/.test(url.pathname)
      ) {
        throw new Error("Invalid repository");
      }
    } catch {
      setError("Please enter a valid GitHub repository URL.");
      return;
    }

    const application: Application = {
      id: `APP-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
      name,
      owner,
      description,
      repository,
      department: String(data.get("department")) as Department,
      dataClassification: String(data.get("classification")),
      framework: "Next.js",
      risk: "unassessed",
      status: "draft",
    };

    onRegister(application);
  }

  return (
    <section className="rounded-xl border border-border bg-surface p-6">
      <h2 className="text-xl font-semibold">
        Register application
      </h2>

      <p className="mt-2 text-sm text-muted">
        Provide application details for governance review.
      </p>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <label className="space-y-2 text-sm">
            <span>Application name</span>
            <input
              name="name"
              required
              maxLength={80}
              placeholder="PeopleAssist"
              className={fieldStyle}
            />
          </label>

          <label className="space-y-2 text-sm">
            <span>Department</span>
            <select
              name="department"
              required
              className={fieldStyle}
            >
              {departments.map((department) => (
                <option key={department} value={department}>
                  {department}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-2 text-sm">
          <span>Application owner</span>
          <input
            name="owner"
            required
            maxLength={80}
            placeholder="Sarah Chen"
            className={fieldStyle}
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span>GitHub repository</span>
          <input
            name="repository"
            type="url"
            required
            maxLength={300}
            placeholder="https://github.com/company/application"
            className={fieldStyle}
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span>Business purpose</span>
          <textarea
            name="description"
            required
            maxLength={1000}
            rows={4}
            placeholder="Describe the problem your application solves."
            className={fieldStyle}
          />
        </label>

        <label className="block space-y-2 text-sm">
          <span>Declared data classification</span>
          <select name="classification" className={fieldStyle}>
            <option>Internal</option>
            <option>Confidential</option>
            <option>Restricted</option>
          </select>
        </label>

        <div className="rounded-lg border border-border bg-background p-4">
          <p className="text-sm font-medium">
            Governance assessment required
          </p>
          <p className="mt-1 text-xs leading-5 text-muted">
            Risk remains unassessed until corporate policies
            and supporting evidence have been evaluated.
          </p>
        </div>

        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}

        <p className="text-xs text-muted">
          Demo only. Drafts are stored temporarily in this
          browser session and disappear on page refresh.
          Do not enter real sensitive information.
        </p>

        <div className="flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-border px-4 py-2.5 text-sm"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background hover:opacity-90"
          >
            Save draft
          </button>
        </div>
      </form>
    </section>
  );
}
