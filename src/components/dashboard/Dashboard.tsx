"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { ensureProfile } from "@/lib/ensure-profile";
import { formatTripDateRange } from "@/lib/date-utils";
import type { Trip, Stop } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";
import { Loader2, LogOut, Map, Plus, Trash2 } from "lucide-react";

interface TripWithStopCount extends Trip {
  stops: Pick<Stop, "arrival_at">[];
}

interface DashboardProps {
  trips: TripWithStopCount[];
  userEmail: string;
}

export function Dashboard({ trips: initialTrips, userEmail }: DashboardProps) {
  const router = useRouter();
  const supabase = createClient();

  const [trips, setTrips] = useState(initialTrips);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function createTrip() {
    setCreating(true);

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setCreating(false);
      return;
    }

    await ensureProfile(supabase, user);

    const { data, error } = await supabase
      .from("trips")
      .insert({
        owner_id: user.id,
        title: "Untitled Trip",
      })
      .select()
      .single();

    if (!error && data) {
      router.push(`/trips/${data.id}`);
      router.refresh();
    }

    setCreating(false);
  }

  async function deleteTrip(id: string, e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();

    if (!confirm("Delete this trip?")) return;

    setDeletingId(id);
    await supabase.from("trips").delete().eq("id", id);
    setTrips((prev) => prev.filter((t) => t.id !== id));
    setDeletingId(null);
    router.refresh();
  }

  async function signOut() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-6">
          <div className="flex items-center gap-2">
            <Map className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-semibold">Itinerary Planner</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-muted-foreground sm:inline">
              {userEmail}
            </span>
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={signOut}>
              <LogOut className="h-4 w-4" />
              Sign out
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">Your Trips</h2>
            <p className="text-muted-foreground">
              Plan routes, set schedules, and share with companions
            </p>
          </div>
          <Button onClick={createTrip} disabled={creating}>
            {creating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Plus className="h-4 w-4" />
            )}
            New Trip
          </Button>
        </div>

        {trips.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Map className="mb-4 h-12 w-12 text-muted-foreground" />
              <h3 className="text-lg font-medium">No trips yet</h3>
              <p className="mt-1 max-w-sm text-sm text-muted-foreground">
                Create your first itinerary by adding stops on the map, setting
                arrival times, and sharing the link with your travel group.
              </p>
              <Button className="mt-4" onClick={createTrip} disabled={creating}>
                <Plus className="h-4 w-4" />
                Create your first trip
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {trips.map((trip) => (
              <Link key={trip.id} href={`/trips/${trip.id}`}>
                <Card className="transition-shadow hover:shadow-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg">{trip.title}</CardTitle>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={(e) => deleteTrip(trip.id, e)}
                        disabled={deletingId === trip.id}
                      >
                        {deletingId === trip.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    {trip.description && (
                      <CardDescription className="line-clamp-2">
                        {trip.description}
                      </CardDescription>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>{trip.stops?.length ?? 0} stops</span>
                      <span>{formatTripDateRange(trip.stops ?? [])}</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
