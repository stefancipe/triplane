"use client";

import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { StopCard } from "@/components/trip/StopCard";
import type { Stop } from "@/lib/types";
import { MapPin } from "lucide-react";

interface StopListProps {
  stops: Stop[];
  readOnly?: boolean;
  selectedStopId?: string | null;
  onSelectStop?: (stop: Stop) => void;
  onUpdateStop: (id: string, updates: Partial<Stop>) => void;
  onDeleteStop: (id: string) => void;
  onReorder: (stops: Stop[]) => void;
}

export function StopList({
  stops,
  readOnly = false,
  selectedStopId,
  onSelectStop,
  onUpdateStop,
  onDeleteStop,
  onReorder,
}: StopListProps) {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  const sortedStops = [...stops].sort((a, b) => a.sort_order - b.sort_order);

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = sortedStops.findIndex((s) => s.id === active.id);
    const newIndex = sortedStops.findIndex((s) => s.id === over.id);
    const reordered = arrayMove(sortedStops, oldIndex, newIndex).map(
      (stop, index) => ({ ...stop, sort_order: index })
    );
    onReorder(reordered);
  }

  if (stops.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-dashed p-8 text-center">
        <MapPin className="mb-2 h-8 w-8 text-muted-foreground" />
        <p className="font-medium">No stops yet</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {readOnly
            ? "This trip has no stops."
            : "Click the map or search for a place to add your first stop."}
        </p>
      </div>
    );
  }

  const renderStop = (stop: Stop, index: number) => (
    <StopCard
      key={stop.id}
      stop={stop}
      index={index}
      readOnly={readOnly}
      isSelected={selectedStopId === stop.id}
      onSelect={onSelectStop}
      onUpdate={onUpdateStop}
      onDelete={onDeleteStop}
    />
  );

  if (readOnly) {
    const visitStops = sortedStops.filter((s) => s.stop_type === "visit");
    const accommodationStops = sortedStops.filter(
      (s) => s.stop_type === "accommodation"
    );

    return (
      <div className="space-y-6">
        {visitStops.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Stops
            </h3>
            <div className="space-y-3">
              {visitStops.map((stop) =>
                renderStop(stop, sortedStops.findIndex((s) => s.id === stop.id))
              )}
            </div>
          </section>
        )}
        {accommodationStops.length > 0 && (
          <section>
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              Accommodation
            </h3>
            <div className="space-y-3">
              {accommodationStops.map((stop) =>
                renderStop(stop, sortedStops.findIndex((s) => s.id === stop.id))
              )}
            </div>
          </section>
        )}
      </div>
    );
  }

  const content = (
    <div className="space-y-3">
      {sortedStops.map((stop, index) => renderStop(stop, index))}
    </div>
  );

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={sortedStops.map((s) => s.id)}
        strategy={verticalListSortingStrategy}
      >
        {content}
      </SortableContext>
    </DndContext>
  );
}
