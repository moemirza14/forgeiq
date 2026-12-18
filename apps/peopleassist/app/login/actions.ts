"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(
  _previousState: { error: string },
  formData: FormData
) {
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();

  const password = String(formData.get("password") ?? "");

  if (!email || !password || email.length > 254 ||
      password.length > 1024) {
    return { error: "Enter a valid email and password." };
  }

  const supabase = await createClient();

  const { data, error } =
    await supabase.auth.signInWithPassword({
      email,
      password,
    });

  if (error || !data.user) {
    return { error: "Invalid credentials or access unavailable." };
  }

  const { data: profile, error: profileError } =
    await supabase
      .from("profiles")
      .select("id")
      .eq("id", data.user.id)
      .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut({ scope: "local" });

    return { error: "Your account is not authorized for PeopleAssist." };
  }

  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();

  const { error } = await supabase.auth.signOut({
    scope: "local",
  });

  if (error) {
    throw new Error("Unable to sign out.");
  }

  redirect("/login");
}
