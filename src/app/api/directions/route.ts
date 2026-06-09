import { NextRequest, NextResponse } from "next/server";
import { getGoogleMapsServerKey } from "@/lib/google-maps";
import type { LatLng } from "@/lib/types";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const stops: LatLng[] = body.stops ?? [];

  if (stops.length < 2) {
    return NextResponse.json({ path: [] });
  }

  const key = getGoogleMapsServerKey();
  const origin = `${stops[0].lat},${stops[0].lng}`;
  const destination = `${stops[stops.length - 1].lat},${stops[stops.length - 1].lng}`;
  const waypoints = stops
    .slice(1, -1)
    .map((s) => `${s.lat},${s.lng}`)
    .join("|");

  const url = new URL("https://maps.googleapis.com/maps/api/directions/json");
  url.searchParams.set("origin", origin);
  url.searchParams.set("destination", destination);
  if (waypoints) url.searchParams.set("waypoints", waypoints);
  url.searchParams.set("key", key);

  const res = await fetch(url.toString());
  const data = await res.json();

  if (data.status !== "OK") {
    return NextResponse.json({ path: stops });
  }

  const path: LatLng[] = [];
  for (const route of data.routes) {
    for (const leg of route.legs) {
      for (const step of leg.steps) {
        path.push({
          lat: step.end_location.lat,
          lng: step.end_location.lng,
        });
      }
    }
  }

  if (path.length === 0) {
    return NextResponse.json({ path: stops });
  }

  return NextResponse.json({ path: [stops[0], ...path] });
}
