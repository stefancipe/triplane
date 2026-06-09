"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { Stop, StopType } from "@/lib/types";
import {
  formatStopDateTime,
  fromDatetimeLocalValue,
  toDatetimeLocalValue,
} from "@/lib/timezone";
import { BedDouble, GripVertical, MapPin, Trash2 } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

interface StopCardProps {
  stop: Stop;
  index: number;
  readOnly?: boolean;
  isSelected?: boolean;
  onSelect?: (stop: Stop) => void;
  onUpdate: (id: string, updates: Partial<Stop>) => void;
  onDelete: (id: string) => void;
}

export function StopCard({
  stop,
  index,
  readOnly = false,
  isSelected = false,
  onSelect,
  onUpdate,
  onDelete,
}: StopCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: stop.id, disabled: readOnly });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  function handleTypeToggle() {
    const nextType: StopType =
      stop.stop_type === "visit" ? "accommodation" : "visit";
    onUpdate(stop.id, { stop_type: nextType });
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`rounded-lg border bg-card p-4 shadow-sm transition-colors ${
        isSelected ? "border-primary ring-1 ring-primary" : ""
      }`}
      onClick={() => onSelect?.(stop)}
    >
      <div className="mb-3 flex items-start gap-2">
        {!readOnly && (
          <button
            type="button"
            className="mt-1 cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing"
            {...attributes}
            {...listeners}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              {index + 1}
            </span>
            {readOnly ? (
              <h3 className="truncate font-medium">{stop.name}</h3>
            ) : (
              <Input
                value={stop.name}
                onChange={(e) => onUpdate(stop.id, { name: e.target.value })}
                className="h-8 font-medium"
                onClick={(e) => e.stopPropagation()}
              />
            )}
          </div>

          <div className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="h-3 w-3" />
            <span>
              {stop.lat.toFixed(4)}, {stop.lng.toFixed(4)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <Badge variant={stop.stop_type === "accommodation" ? "accommodation" : "visit"}>
            {stop.stop_type === "accommodation" ? "Sleep" : "Visit"}
          </Badge>
          {!readOnly && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={(e) => {
                  e.stopPropagation();
                  handleTypeToggle();
                }}
                title="Toggle accommodation"
              >
                <BedDouble className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="h-8 w-8 text-destructive"
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(stop.id);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <Label className="text-xs text-muted-foreground">Arrival</Label>
          {readOnly ? (
            <p className="mt-1 text-sm">
              {formatStopDateTime(stop.arrival_at)}
            </p>
          ) : (
            <Input
              type="datetime-local"
              value={toDatetimeLocalValue(stop.arrival_at)}
              onChange={(e) =>
                onUpdate(stop.id, {
                  arrival_at: fromDatetimeLocalValue(e.target.value),
                })
              }
              className="mt-1"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
        <div>
          <Label className="text-xs text-muted-foreground">Departure</Label>
          {readOnly ? (
            <p className="mt-1 text-sm">
              {formatStopDateTime(stop.departure_at)}
            </p>
          ) : (
            <Input
              type="datetime-local"
              value={toDatetimeLocalValue(stop.departure_at)}
              onChange={(e) =>
                onUpdate(stop.id, {
                  departure_at: fromDatetimeLocalValue(e.target.value),
                })
              }
              className="mt-1"
              onClick={(e) => e.stopPropagation()}
            />
          )}
        </div>
      </div>

      <div className="mt-3">
        <Label className="text-xs text-muted-foreground">Notes</Label>
        {readOnly ? (
          <p className="mt-1 whitespace-pre-wrap text-sm text-muted-foreground">
            {stop.notes || "—"}
          </p>
        ) : (
          <Textarea
            value={stop.notes ?? ""}
            onChange={(e) => onUpdate(stop.id, { notes: e.target.value })}
            placeholder="Add notes for this stop..."
            className="mt-1 min-h-[60px]"
            onClick={(e) => e.stopPropagation()}
          />
        )}
      </div>
    </div>
  );
}
