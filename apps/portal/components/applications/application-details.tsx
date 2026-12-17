"use client";

import { useState } from "react";
import { AssessmentPanel } from "./assessment-panel";
import { PolicyPanel } from "./policy-panel";
import type { Application } from "@/lib/applications";

const tabs = [
  "Overview",
  "Assessment",
  "Policies",
  "Approvals",
  "Deployments",
] as const;

type Tab = (typeof tabs)[number];

export function ApplicationDetails({
  application,
  onClose,
}: {
  application: Application;
  onClose: () => void;
}) {
  const [activeTab, setActiveTab] =
    useState<Tab>("Overview");

  const details = [
    { label: "Application ID", value: application.id },
    { label: "Application owner", value: application.owner },
    { label: "Department", value: application.department },
    { label: "Framework", value: application.framework },
    {
      label: "Data classification",
      value: application.dataClassification,
    },
    { label: "Risk level", value: application.risk },
  ];

  return (
    <section
      aria-label="Application details"
      className="overflow-hidden rounded-xl border border-border bg-surface"
    >
      <header className="flex items-start justify-between gap-4 p-6">
        <div>
          <div className="mb-2 font-mono text-xs text-muted">
            {application.id} / {application.department}
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">
            {application.name}
          </h2>

          <span className="mt-3 inline-flex rounded-full border border-border bg-background px-3 py-1 text-xs capitalize">
            {application.status.replaceAll("_", " ")}
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-border px-4 py-2 text-sm hover:bg-surface-hover"
        >
          Close
        </button>
      </header>

      <div
        role="group"
        aria-label="Application sections"
        className="flex overflow-x-auto border-y border-border px-6"
      >
        {tabs.map((tab) => (
          <button
            key={tab}
            type="button"
            aria-pressed={activeTab === tab}
            onClick={() => setActiveTab(tab)}
            className={`whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors ${
              activeTab === tab
                ? "border-foreground text-foreground"
                : "border-transparent text-muted hover:text-foreground"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="p-6">

        <div hidden={activeTab !== "Overview"}>
          <h3 className="mb-4 text-lg font-semibold">
            Application information
          </h3>

          <dl className="grid gap-6 rounded-lg border border-border bg-background p-5 sm:grid-cols-2 lg:grid-cols-3">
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

          <h3 className="mt-6 text-sm font-semibold">
            Business purpose
          </h3>

          <p className="mt-2 text-sm leading-6 text-muted">
            {application.description}
          </p>

          <h3 className="mt-6 text-sm font-semibold">
            Source repository
          </h3>

          <p className="mt-2 break-all font-mono text-xs text-muted">
            {application.repository ?? "Not provided"}
          </p>
        </div>

        <div hidden={activeTab !== "Assessment"}>
          {application.id === "APP-002" ? (
            <AssessmentPanel />
          ) : (
            <p className="rounded-lg border border-border p-5 text-sm text-muted">
              Live assessment is currently available for
              the PeopleAssist demonstration application.
            </p>
          )}
        </div>

        <div hidden={activeTab !== "Policies"}>
          {application.id === "APP-002" ? (
            <PolicyPanel />
          ) : (
            <p className="text-sm text-muted">
              Policy checks are currently available for PeopleAssist.
            </p>
          )}
        </div>

        {activeTab === "Approvals" && (
          <PendingSection
            title="Approval workflow"
            description="Required business and security approvals will be managed here before deployment."
          />
        )}

        {activeTab === "Deployments" && (
          <PendingSection
            title="Deployment management"
            description="Approved application versions and their deployment history will appear here."
          />
        )}
      </div>
    </section>
  );
}

function PendingSection({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-border bg-background p-8">
      <span className="text-xs text-muted">
        Not yet implemented
      </span>

      <h3 className="mt-2 text-lg font-semibold">
        {title}
      </h3>

      <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
        {description}
      </p>
    </div>
  );
}
