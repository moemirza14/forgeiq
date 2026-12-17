"use client";

import { useState } from "react";
import { ApplicationDetails } from "@/components/applications/application-details";
import type { Application } from "@/lib/applications";
import { SummaryCards } from "./summary-cards";
import { ApplicationInventory } from "./application-inventory";
import { RegistrationForm } from "@/components/applications/registration-form";

export function DashboardWorkspace({
  initialApplications,
  registrationIdentity,
}: {
  initialApplications: Application[];
  registrationIdentity: {
    name: string;
    department: string;
  } | null;
}) {
  const [applications, setApplications] =
    useState(initialApplications);

  const [showRegistration, setShowRegistration] =
    useState(false);

  const [notification, setNotification] = useState("");

  const [selectedApplicationId, setSelectedApplicationId] =
    useState<string | null>(null);

  const selectedApplication = applications.find(
    (app) => app.id === selectedApplicationId
  );

  function registerApplication(application: Application) {
    setApplications((current) => [
      ...current,
      application,
    ]);

    setShowRegistration(false);

    setNotification(
      `${application.name} saved as an unassessed draft.`
    );
  }

  return (
    <div className="space-y-8">
      <section className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-medium tracking-wider text-muted">
            MERIDIAN CAPITAL
          </p>

          <h1 className="text-3xl font-semibold tracking-tight">
            Application overview
          </h1>

          <p className="mt-2 text-sm text-muted">
            Build freely. Deploy responsibly.
          </p>
        </div>

        {registrationIdentity && (
        <button
          type="button"
          aria-expanded={showRegistration}
          onClick={() => {
            setShowRegistration(!showRegistration);
            setNotification("");
          }}
          className="rounded-lg bg-foreground px-4 py-2.5 text-sm font-medium text-background hover:opacity-90"
        >
          {showRegistration
            ? "Close registration"
            : "+ Register application"}
        </button>
        )}
      </section>

      {notification && (
        <div
          role="status"
          className="rounded-lg border border-success/20 bg-success/10 p-4 text-sm text-success"
        >
          {notification}
        </div>
      )}

      {showRegistration && registrationIdentity && (
        <RegistrationForm
          identity={registrationIdentity}
          onRegister={registerApplication}
          onCancel={() => setShowRegistration(false)}
        />
      )}

      <SummaryCards applications={applications} />

      <ApplicationInventory
        applications={applications}
        onSelect={(application) => {
          setSelectedApplicationId(application.id);
          setShowRegistration(false);
        }}
      />

      {selectedApplication && (
        <ApplicationDetails
          key={selectedApplication.id}
          application={selectedApplication}
          onClose={() => setSelectedApplicationId(null)}
        />
      )}
    </div>
  );
}
