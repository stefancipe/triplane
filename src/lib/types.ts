export type StopType = "visit" | "accommodation";

export interface Profile {
  id: string;
  display_name: string | null;
  avatar_url: string | null;
  created_at: string;
}

export interface Trip {
  id: string;
  owner_id: string;
  title: string;
  description: string | null;
  share_token: string;
  is_public: boolean;
  created_at: string;
  updated_at: string;
}

export interface Stop {
  id: string;
  trip_id: string;
  sort_order: number;
  name: string;
  lat: number;
  lng: number;
  place_id: string | null;
  stop_type: StopType;
  arrival_at: string | null;
  departure_at: string | null;
  notes: string | null;
  created_at: string;
}

export interface TripWithStops extends Trip {
  stops: Stop[];
}

export interface PlacePrediction {
  placeId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}
