"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useTheme } from "next-themes";
import {
  GoogleMap,
  Marker,
  Polyline,
  useJsApiLoader,
} from "@react-google-maps/api";
import {
  DEFAULT_MAP_CENTER,
  DEFAULT_MAP_ZOOM,
  GOOGLE_MAPS_LIBRARIES,
  getGoogleMapsApiKey,
} from "@/lib/google-maps";
import { DARK_MAP_STYLES } from "@/lib/map-styles";
import type { LatLng, Stop } from "@/lib/types";

const mapContainerStyle = { width: "100%", height: "100%" };

interface TripMapProps {
  stops: Stop[];
  readOnly?: boolean;
  routePath?: LatLng[];
  onMapClick?: (position: LatLng) => void;
  onMarkerClick?: (stop: Stop) => void;
  selectedStopId?: string | null;
}

export function TripMap({
  stops,
  readOnly = false,
  routePath = [],
  onMapClick,
  onMarkerClick,
  selectedStopId,
}: TripMapProps) {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: getGoogleMapsApiKey(),
    libraries: GOOGLE_MAPS_LIBRARIES,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);

  const center = useMemo(() => {
    if (stops.length > 0) {
      const avgLat = stops.reduce((sum, s) => sum + s.lat, 0) / stops.length;
      const avgLng = stops.reduce((sum, s) => sum + s.lng, 0) / stops.length;
      return { lat: avgLat, lng: avgLng };
    }
    return DEFAULT_MAP_CENTER;
  }, [stops]);

  useEffect(() => {
    if (!map || stops.length === 0) return;

    const bounds = new google.maps.LatLngBounds();
    stops.forEach((stop) => bounds.extend({ lat: stop.lat, lng: stop.lng }));
    map.fitBounds(bounds, 48);
  }, [map, stops]);

  useEffect(() => {
    if (!map) return;
    map.setOptions({
      styles: isDark ? DARK_MAP_STYLES : [],
    });
  }, [map, isDark]);

  const handleMapClick = useCallback(
    (e: google.maps.MapMouseEvent) => {
      if (readOnly || !onMapClick || !e.latLng) return;
      onMapClick({ lat: e.latLng.lat(), lng: e.latLng.lng() });
    },
    [readOnly, onMapClick]
  );

  if (loadError) {
    return (
      <div className="flex h-full items-center justify-center bg-muted p-6 text-center text-sm text-muted-foreground">
        Failed to load Google Maps. Check your API key configuration.
      </div>
    );
  }

  if (!isLoaded) {
    return (
      <div className="flex h-full items-center justify-center bg-muted text-sm text-muted-foreground">
        Loading map...
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={stops.length > 0 ? undefined : DEFAULT_MAP_ZOOM}
      onClick={handleMapClick}
      onLoad={setMap}
      options={{
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
        clickableIcons: !readOnly,
        styles: isDark ? DARK_MAP_STYLES : [],
      }}
    >
      {stops.map((stop, index) => (
        <Marker
          key={stop.id}
          position={{ lat: stop.lat, lng: stop.lng }}
          label={{
            text: String(index + 1),
            color: "white",
            fontWeight: "bold",
          }}
          icon={{
            path: google.maps.SymbolPath.CIRCLE,
            fillColor:
              stop.stop_type === "accommodation"
                ? "#f59e0b"
                : selectedStopId === stop.id
                  ? "#1d4ed8"
                  : "#2563eb",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            scale: 12,
          }}
          onClick={() => onMarkerClick?.(stop)}
        />
      ))}

      {routePath.length > 1 && (
        <Polyline
          path={routePath}
          options={{
            strokeColor: "#2563eb",
            strokeOpacity: 0.8,
            strokeWeight: 4,
          }}
        />
      )}
    </GoogleMap>
  );
}
