"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentProfile } from "@/lib/supabase/profile";
import {
  APPLICATION_FIELDS,
  mapApplication,
} from "@/lib/supabase/applications";

const RegistrationSchema = z.object({
  name: z.string().trim().min(1).max(80),
  description: z.string().trim().min(1).max(1000),
  repository: z.string().trim().max(300).regex(
    /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/?$/
  ),
  classification: z.enum([
    "Internal", "Confidential", "Restricted",
  ]),
});

export async function registerApplication(formData: FormData) {
  const profile = await getCurrentProfile();

  if (!profile || profile.role !== "citizen_developer") {
    return { error: "You are not authorized to register applications." };
  }

  const result = RegistrationSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
    repository: formData.get("repository"),
    classification: formData.get("classification"),
  });

  if (!result.success) {
    return { error: "Please review the application details." };
  }

  const department =
    profile.department === "Human Resources"
      ? "HR"
      : profile.department;

  const supabase = await createClient();

  const { data, error } = await supabase
    .from("applications")
    .insert({
      name: result.data.name,
      description: result.data.description,
      repository: result.data.repository,
      data_classification: result.data.classification,
      owner_id: profile.id,
      owner: profile.full_name,
      department,
    })
    .select(APPLICATION_FIELDS)
    .single();

  if (error) {
    console.error("Application registration failed:", error.code);
    return { error: "Unable to register the application." };
  }

  return { application: mapApplication(data) };
}
