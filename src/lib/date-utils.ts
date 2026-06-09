import { format } from "date-fns";

export function formatTripDateRange(stops: { arrival_at: string | null }[]): string {
  const dates = stops
    .map((s) => s.arrival_at)
    .filter((d): d is string => Boolean(d))
    .map((d) => new Date(d))
    .sort((a, b) => a.getTime() - b.getTime());

  if (dates.length === 0) return "No dates set";

  const start = dates[0];
  const end = dates[dates.length - 1];

  if (format(start, "yyyy-MM-dd") === format(end, "yyyy-MM-dd")) {
    return format(start, "MMM d, yyyy");
  }

  return `${format(start, "MMM d")} – ${format(end, "MMM d, yyyy")}`;
}
