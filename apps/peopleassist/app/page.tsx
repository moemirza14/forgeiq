import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { getCurrentProfile } from "@/lib/supabase/profile";
import { PeopleAssist } from "@/components/people-assist";

export const metadata = {
  title: "PeopleAssist | Meridian Capital",
  description: "Internal employee policy assistant.",
};

async function AuthenticatedPeopleAssist() {
  await connection();

  const profile = await getCurrentProfile();

  if (!profile) {
    redirect("/login");
  }

  return (
    <PeopleAssist
      employeeName={profile.full_name || profile.email || "Employee"}
    />
  );
}

export default function Home() {
  return (
    <Suspense fallback={<p className="p-8">Verifying session...</p>}>
      <AuthenticatedPeopleAssist />
    </Suspense>
  );
}
