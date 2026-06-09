export const GOOGLE_MAPS_LIBRARIES: ("places" | "geometry")[] = ["places", "geometry"];

export const DEFAULT_MAP_CENTER = { lat: 48.8566, lng: 2.3522 };
export const DEFAULT_MAP_ZOOM = 5;

export function getGoogleMapsApiKey(): string {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ?? "";
}

export function getGoogleMapsServerKey(): string {
  const key = process.env.GOOGLE_MAPS_SERVER_KEY;
  if (!key) {
    throw new Error("GOOGLE_MAPS_SERVER_KEY is not set");
  }
  return key;
}
