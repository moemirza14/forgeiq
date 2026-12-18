import "server-only";

import { createClient } from "./server";

export async function getCurrentProfile() {
  const supabase = await createClient();

  const { data: { user }, error } =
    await supabase.auth.getUser();

  if (error || !user) {
    return null;
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id, full_name, department, role")
      .eq("id", user.id)
      .maybeSingle();

  if (profileError || !profile) {
    return null;
  }

  return {
    ...profile,
    email: user.email,
  };
}
