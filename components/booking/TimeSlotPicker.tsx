"use client";

import { useEffect } from "react";
import { useLazyGetAvailableSlotsQuery } from "@/lib/redux/api/bookingApi";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { toFriendlyError } from "@/lib/utils/apiError";
import { buildUtcIso, formatTime, getTimeZoneLabel } from "@/lib/utils/datetime";
import { cn } from "@/lib/utils/cn";
import type { TimeSlot } from "@/lib/types/api";

interface TimeSlotPickerProps {
  providerId: string;
  serviceId: string;
  date: string;
  selectedSlot: TimeSlot | null;
  onSelectSlot: (slot: TimeSlot) => void;
}

export function TimeSlotPicker({
  providerId,
  serviceId,
  date,
  selectedSlot,
  onSelectSlot,
}: TimeSlotPickerProps) {
  const [trigger, { data, isFetching, isError, error }] = useLazyGetAvailableSlotsQuery();

  useEffect(() => {
    trigger({ providerId, body: { date, items: [{ serviceId, quantity: 1 }] } });
  }, [trigger, providerId, serviceId, date]);

  function retry() {
    trigger({ providerId, body: { date, items: [{ serviceId, quantity: 1 }] } });
  }

  if (isFetching) {
    return (
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3" aria-label="Loading available times">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-12 w-full rounded-lg" />
        ))}
      </div>
    );
  }

  if (isError) {
    const friendly = toFriendlyError(error);
    return <ErrorState message={friendly.message} onRetry={retry} />;
  }

  const slots = data?.slots ?? [];
  if (slots.length === 0) {
    return (
      <EmptyState
        title="No times available for this date"
        description="Please choose a different date from the calendar."
      />
    );
  }

  const zoneLabel = getTimeZoneLabel(buildUtcIso(date, slots[0]!.start));

  return (
    <div>
      <p className="mb-4 text-sm text-ink-soft">
        Showing times in your local timezone
        {zoneLabel ? ` (${zoneLabel})` : ""}.
      </p>
      <div
        role="group"
        aria-label="Available appointment times"
        className="grid grid-cols-2 gap-2.5 sm:grid-cols-3"
      >
        {slots.map((slot) => {
          const startIso = buildUtcIso(date, slot.start);
          const endIso = buildUtcIso(date, slot.end);
          const isSelected = selectedSlot?.start === slot.start && selectedSlot?.end === slot.end;
          return (
            <button
              key={`${slot.start}-${slot.end}`}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectSlot(slot)}
              className={cn(
                "flex h-12 flex-col items-center justify-center rounded-lg text-sm font-medium transition-all duration-150",
                isSelected
                  ? "bg-accent text-accent-contrast shadow-md shadow-accent/20"
                  : "bg-surface text-ink ring-1 ring-border hover:ring-accent hover:shadow-sm",
              )}
            >
              <span>{formatTime(startIso)}</span>
              <span className={cn("text-[11px] font-normal", isSelected ? "text-accent-contrast/80" : "text-ink-faint")}>
                to {formatTime(endIso)}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
