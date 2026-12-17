import "server-only";

import { z } from "zod";
import { createClient } from "./server";
import type { Application } from "@/lib/applications";

export const APPLICATION_FIELDS =
  "id,name,description,department,owner,risk,status,data_classification,framework,repository";

const ApplicationRowSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  department: z.enum([
    "HR", "Finance", "Legal", "Operations", "Investment",
  ]),
  owner: z.string(),
  risk: z.enum(["unassessed", "low", "medium", "prohibited"]),
  status: z.enum([
    "draft", "submitted", "assessing", "eligible",
    "in_review", "approved", "blocked", "deployed",
  ]),
  data_classification: z.string(),
  framework: z.string(),
  repository: z.string().nullable(),
});

export function mapApplication(input: unknown): Application {
  const row = ApplicationRowSchema.parse(input);

  return {
    id: row.id,
    name: row.name,
    description: row.description,
    department: row.department,
    owner: row.owner,
    risk: row.risk,
    status: row.status,
    dataClassification: row.data_classification,
    framework: row.framework,
    repository: row.repository ?? undefined,
  };
}

export async function listApplications() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .select(APPLICATION_FIELDS)
    .order("id");

  if (error) {
    throw new Error("Unable to retrieve applications.");
  }

  return data.map(mapApplication);
}
