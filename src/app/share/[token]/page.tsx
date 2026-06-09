import { notFound } from "next/navigation";
import { TripEditor } from "@/components/trip/TripEditor";
import { createServiceClient } from "@/lib/supabase/server";

interface SharePageProps {
  params: Promise<{ token: string }>;
}

export default async function SharePage({ params }: SharePageProps) {
  const { token } = await params;
  const supabase = createServiceClient();

  const { data: trip } = await supabase
    .from("trips")
    .select("*")
    .eq("share_token", token)
    .eq("is_public", true)
    .single();

  if (!trip) {
    notFound();
  }

  const { data: stops } = await supabase
    .from("stops")
    .select("*")
    .eq("trip_id", trip.id)
    .order("sort_order", { ascending: true });

  return <TripEditor trip={{ ...trip, stops: stops ?? [] }} readOnly />;
}
