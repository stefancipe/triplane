"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TripMap } from "@/components/map/TripMap";
import { PlaceSearch } from "@/components/map/PlaceSearch";
import { ShareButton } from "@/components/trip/ShareButton";
import { StopList } from "@/components/trip/StopList";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { createClient } from "@/lib/supabase/client";
import type { LatLng, Stop, Trip, TripWithStops } from "@/lib/types";
import { ThemeToggle } from "@/components/theme-toggle";
import { ArrowLeft, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";

interface TripEditorProps {
  trip: TripWithStops;
  readOnly?: boolean;
}

export function TripEditor({ trip: initialTrip, readOnly = false }: TripEditorProps) {
  const router = useRouter();
  const supabase = createClient();

  const [trip, setTrip] = useState(initialTrip);
  const [stops, setStops] = useState<Stop[]>(initialTrip.stops);
  const [routePath, setRoutePath] = useState<LatLng[]>([]);
  const [selectedStopId, setSelectedStopId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const sortedStops = [...stops].sort((a, b) => a.sort_order - b.sort_order);

  const fetchRoute = useCallback(async (currentStops: Stop[]) => {
    if (currentStops.length < 2) {
      setRoutePath([]);
      return;
    }

    const ordered = [...currentStops].sort((a, b) => a.sort_order - b.sort_order);
    const res = await fetch("/api/directions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stops: ordered.map((s) => ({ lat: s.lat, lng: s.lng })),
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setRoutePath(data.path ?? []);
    }
  }, []);

  useEffect(() => {
    fetchRoute(stops);
  }, [stops, fetchRoute]);

  async function updateTrip(updates: Partial<Trip>) {
    if (readOnly) return;
    setSaving(true);
    const { data, error } = await supabase
      .from("trips")
      .update(updates)
      .eq("id", trip.id)
      .select()
      .single();

    if (!error && data) {
      setTrip((prev) => ({ ...prev, ...data }));
    }
    setSaving(false);
  }

  async function addStop(place: {
    name: string;
    lat: number;
    lng: number;
    placeId: string | null;
  }) {
    if (readOnly) return;

    const maxOrder = stops.reduce((max, s) => Math.max(max, s.sort_order), -1);
    const { data, error } = await supabase
      .from("stops")
      .insert({
        trip_id: trip.id,
        sort_order: maxOrder + 1,
        name: place.name,
        lat: place.lat,
        lng: place.lng,
        place_id: place.placeId,
        stop_type: "visit",
      })
      .select()
      .single();

    if (!error && data) {
      setStops((prev) => [...prev, data]);
    }
  }

  async function handleMapClick(position: LatLng) {
    if (readOnly) return;

    const res = await fetch(
      `/api/places/reverse-geocode?lat=${position.lat}&lng=${position.lng}`
    );
    let name = `Stop at ${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`;

    if (res.ok) {
      const data = await res.json();
      if (data.name) name = data.name;
    }

    await addStop({
      name,
      lat: position.lat,
      lng: position.lng,
      placeId: null,
    });
  }

  async function updateStop(id: string, updates: Partial<Stop>) {
    if (readOnly) return;

    setStops((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
    );

    const { error } = await supabase.from("stops").update(updates).eq("id", id);
    if (error) {
      setStops(initialTrip.stops);
    }
  }

  async function deleteStop(id: string) {
    if (readOnly) return;

    setStops((prev) => prev.filter((s) => s.id !== id));
    await supabase.from("stops").delete().eq("id", id);
  }

  async function reorderStops(reordered: Stop[]) {
    if (readOnly) return;

    setStops(reordered);
    await Promise.all(
      reordered.map((stop) =>
        supabase
          .from("stops")
          .update({ sort_order: stop.sort_order })
          .eq("id", stop.id)
      )
    );
  }

  async function deleteTrip() {
    if (readOnly) return;
    if (!confirm("Delete this trip? This cannot be undone.")) return;

    setDeleting(true);
    await supabase.from("trips").delete().eq("id", trip.id);
    router.push("/");
    router.refresh();
  }

  return (
    <div className="flex h-[calc(100vh-0px)] flex-col">
      {!readOnly && (
        <header className="border-b bg-card px-4 py-3 sm:px-6">
          <div className="mx-auto flex max-w-7xl items-center gap-3">
            <Button variant="ghost" size="icon" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex-1 space-y-1">
              <Input
                value={trip.title}
                onChange={(e) => setTrip((prev) => ({ ...prev, title: e.target.value }))}
                onBlur={() => updateTrip({ title: trip.title })}
                className="h-9 border-0 bg-transparent px-0 text-lg font-semibold shadow-none focus-visible:ring-0"
              />
              <Textarea
                value={trip.description ?? ""}
                onChange={(e) =>
                  setTrip((prev) => ({ ...prev, description: e.target.value }))
                }
                onBlur={() => updateTrip({ description: trip.description })}
                placeholder="Add a description..."
                className="min-h-0 resize-none border-0 bg-transparent px-0 py-0 text-sm text-muted-foreground shadow-none focus-visible:ring-0"
                rows={1}
              />
            </div>
            <div className="flex items-center gap-2">
              {saving && (
                <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              )}
              <ThemeToggle />
              <ShareButton shareToken={trip.share_token} />
              <Button
                variant="destructive"
                size="icon"
                onClick={deleteTrip}
                disabled={deleting}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </header>
      )}

      {readOnly && (
        <header className="flex items-center justify-center gap-3 border-b bg-blue-50 px-4 py-3 text-center text-sm text-blue-800 dark:bg-blue-950/50 dark:text-blue-200 sm:px-6">
          <span>
            Viewing <strong>{trip.title}</strong> — read only
          </span>
          <ThemeToggle />
        </header>
      )}

      <div className="flex flex-1 flex-col overflow-hidden lg:flex-row">
        <div className="relative h-[45vh] min-h-[280px] flex-1 lg:h-auto">
          {!readOnly && (
            <div className="absolute left-3 right-3 top-3 z-10">
              <PlaceSearch onPlaceSelect={addStop} />
            </div>
          )}
          <TripMap
            stops={sortedStops}
            readOnly={readOnly}
            routePath={routePath}
            onMapClick={handleMapClick}
            onMarkerClick={(stop) => setSelectedStopId(stop.id)}
            selectedStopId={selectedStopId}
          />
        </div>

        <aside className="w-full overflow-y-auto border-t bg-background p-4 lg:w-[420px] lg:border-l lg:border-t-0 xl:w-[480px]">
          {readOnly && (
            <div className="mb-4">
              <h1 className="text-xl font-semibold">{trip.title}</h1>
              {trip.description && (
                <p className="mt-1 text-sm text-muted-foreground">
                  {trip.description}
                </p>
              )}
            </div>
          )}
          <StopList
            stops={stops}
            readOnly={readOnly}
            selectedStopId={selectedStopId}
            onSelectStop={(stop) => setSelectedStopId(stop.id)}
            onUpdateStop={updateStop}
            onDeleteStop={deleteStop}
            onReorder={reorderStops}
          />
        </aside>
      </div>
    </div>
  );
}
