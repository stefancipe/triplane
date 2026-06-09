"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import type { PlacePrediction } from "@/lib/types";
import { Search } from "lucide-react";

interface PlaceSearchProps {
  disabled?: boolean;
  onPlaceSelect: (place: {
    name: string;
    lat: number;
    lng: number;
    placeId: string | null;
  }) => void;
}

export function PlaceSearch({ disabled, onPlaceSelect }: PlaceSearchProps) {
  const [query, setQuery] = useState("");
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);

    if (query.length < 2) {
      setPredictions([]);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(
          `/api/places/autocomplete?input=${encodeURIComponent(query)}`
        );
        if (res.ok) {
          const data = await res.json();
          setPredictions(data.predictions ?? []);
          setIsOpen(true);
        }
      } finally {
        setLoading(false);
      }
    }, 300);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query]);

  async function handleSelect(prediction: PlacePrediction) {
    setQuery(prediction.mainText);
    setIsOpen(false);
    setPredictions([]);

    const res = await fetch(
      `/api/places/details?placeId=${encodeURIComponent(prediction.placeId)}`
    );
    if (!res.ok) return;

    const data = await res.json();
    onPlaceSelect({
      name: data.name,
      lat: data.lat,
      lng: data.lng,
      placeId: data.placeId,
    });
    setQuery("");
  }

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search for a place to add..."
          className="pl-9"
          disabled={disabled}
        />
      </div>

      {isOpen && predictions.length > 0 && (
        <ul className="absolute z-50 mt-1 max-h-60 w-full overflow-auto rounded-md border bg-card shadow-lg">
          {predictions.map((prediction) => (
            <li key={prediction.placeId}>
              <button
                type="button"
                className="w-full px-3 py-2 text-left text-sm hover:bg-accent"
                onClick={() => handleSelect(prediction)}
              >
                <span className="font-medium">{prediction.mainText}</span>
                {prediction.secondaryText && (
                  <span className="ml-1 text-muted-foreground">
                    {prediction.secondaryText}
                  </span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {loading && (
        <p className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
          ...
        </p>
      )}
    </div>
  );
}
