import { notFound, redirect } from "next/navigation";
import { TripEditor } from "@/components/trip/TripEditor";
import { createClient } from "@/lib/supabase/server";

interface TripPageProps {
  params: Promise<{ id: string }>;
}

export default async function TripPage({ params }: TripPageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: trip } = await supabase
    .from("trips")
    .select("*")
    .eq("id", id)
    .eq("owner_id", user.id)
    .single();

  if (!trip) {
    notFound();
  }

  const { data: stops } = await supabase
    .from("stops")
    .select("*")
    .eq("trip_id", id)
    .order("sort_order", { ascending: true });

  return <TripEditor trip={{ ...trip, stops: stops ?? [] }} />;
}
