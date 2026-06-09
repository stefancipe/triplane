import { redirect } from "next/navigation";
import { Dashboard } from "@/components/dashboard/Dashboard";
import { ensureProfile } from "@/lib/ensure-profile";
import { createClient } from "@/lib/supabase/server";

export default async function HomePage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  await ensureProfile(supabase, user);

  const { data: trips } = await supabase
    .from("trips")
    .select("*, stops(arrival_at)")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false });

  return (
    <Dashboard trips={trips ?? []} userEmail={user.email ?? ""} />
  );
}
