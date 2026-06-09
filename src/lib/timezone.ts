import { format } from "date-fns";

export function formatStopDateTime(isoString: string | null): string {
  if (!isoString) return "—";

  const date = new Date(isoString);
  return format(date, "MMM d, yyyy h:mm a");
}

export function toDatetimeLocalValue(isoString: string | null): string {
  if (!isoString) return "";

  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, "0");

  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function fromDatetimeLocalValue(value: string): string | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString();
}
