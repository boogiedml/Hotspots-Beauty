"use client";

import { useEffect, useMemo } from "react";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { useLazyGetAvailabilityCalendarQuery } from "@/lib/redux/api/bookingApi";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { toFriendlyError } from "@/lib/utils/apiError";
import { isDateBeforeToday, isSameOrBeforeCurrentMonth, monthLabel, toDateKey } from "@/lib/utils/datetime";
import type { CalendarDayStatus } from "@/lib/types/api";
import { cn } from "@/lib/utils/cn";

const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

interface AvailabilityCalendarProps {
  providerId: string;
  serviceId: string;
  month: number;
  year: number;
  onMonthChange: (month: number, year: number) => void;
  selectedDate: string | null;
  onSelectDate: (date: string) => void;
}

function describeStatus(status: CalendarDayStatus | undefined, isPast: boolean): string {
  if (isPast) return "unavailable — this date has passed";
  if (status === "closed") return "closed";
  if (status === "fully_booked") return "fully booked";
  if (status === "available") return "available";
  return "unavailable";
}

export function AvailabilityCalendar({
  providerId,
  serviceId,
  month,
  year,
  onMonthChange,
  selectedDate,
  onSelectDate,
}: AvailabilityCalendarProps) {
  const [trigger, { data, isFetching, isError, error }] = useLazyGetAvailabilityCalendarQuery();

  useEffect(() => {
    trigger({ providerId, body: { month, year, items: [{ serviceId, quantity: 1 }] } });
  }, [trigger, providerId, serviceId, month, year]);

  const statusByDate = useMemo(() => {
    const map = new Map<string, CalendarDayStatus>();
    data?.calendar.forEach((day) => map.set(day.date, day.status));
    return map;
  }, [data]);

  const daysInMonth = new Date(year, month, 0).getDate();
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const previousDisabled = isSameOrBeforeCurrentMonth(month, year);
  const friendlyError = isError ? toFriendlyError(error) : null;

  function goToPreviousMonth() {
    onMonthChange(month === 1 ? 12 : month - 1, month === 1 ? year - 1 : year);
  }

  function goToNextMonth() {
    onMonthChange(month === 12 ? 1 : month + 1, month === 12 ? year + 1 : year);
  }

  function retry() {
    trigger({ providerId, body: { month, year, items: [{ serviceId, quantity: 1 }] } });
  }

  return (
    <div className="rounded-xl bg-surface/90 p-4 shadow-sm shadow-accent/5 ring-1 ring-border/80 backdrop-blur sm:p-5">
      <div className="mb-5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={goToPreviousMonth}
          disabled={previousDisabled}
          aria-label="Go to previous month"
          className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          <HiOutlineChevronLeft className="size-5" aria-hidden="true" />
        </button>
        <p className="text-base font-semibold text-ink" aria-live="polite">
          {monthLabel(month, year)}
        </p>
        <button
          type="button"
          onClick={goToNextMonth}
          aria-label="Go to next month"
          className="flex size-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-paper-soft"
        >
          <HiOutlineChevronRight className="size-5" aria-hidden="true" />
        </button>
      </div>

      {friendlyError ? (
        <ErrorState message={friendlyError.message} onRetry={retry} />
      ) : isFetching ? (
        <div className="grid grid-cols-7 gap-1.5" aria-label="Loading calendar">
          {Array.from({ length: 35 }).map((_, index) => (
            <Skeleton key={index} className="aspect-square rounded-full" />
          ))}
        </div>
      ) : (
        <div
          role="group"
          aria-label={`Choose a date in ${monthLabel(month, year)}`}
          className="grid grid-cols-7 gap-1.5"
        >
          {WEEKDAY_LABELS.map((label) => (
            <div
              key={label}
              aria-hidden="true"
              className="pb-2 text-center text-[11px] font-semibold uppercase tracking-wide text-ink-faint"
            >
              {label}
            </div>
          ))}
          {Array.from({ length: firstWeekday }).map((_, index) => (
            <div key={`pad-${index}`} aria-hidden="true" />
          ))}
          {Array.from({ length: daysInMonth }).map((_, index) => {
            const day = index + 1;
            const dateKey = toDateKey(year, month, day);
            const status = statusByDate.get(dateKey);
            const isPast = isDateBeforeToday(dateKey);
            const isAvailable = !isPast && status === "available";
            const isSelected = selectedDate === dateKey;

            return (
              <button
                key={dateKey}
                type="button"
                disabled={!isAvailable}
                aria-pressed={isSelected}
                aria-label={`${monthLabel(month, year)} ${day}, ${describeStatus(status, isPast)}`}
                onClick={() => onSelectDate(dateKey)}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center rounded-full text-sm transition-all duration-150",
                  isSelected && "bg-accent font-semibold text-accent-contrast shadow-md shadow-accent/25",
                  !isSelected &&
                    isAvailable &&
                    "bg-transparent text-ink hover:bg-accent-soft hover:text-accent",
                  !isAvailable && "cursor-default text-ink-faint/70",
                )}
              >
                <span className={cn(!isAvailable && !isPast && status === "fully_booked" && "line-through")}>
                  {day}
                </span>
                {!isPast && status === "available" && !isSelected && (
                  <span className="absolute bottom-1 h-1 w-1 rounded-full bg-accent/70" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}

      <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-border/70 pt-4 text-xs text-ink-soft">
        <li className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
          Available
        </li>
        <li className="flex items-center gap-2">
          <span className="text-ink-faint line-through" aria-hidden="true">
            12
          </span>
          Full / closed
        </li>
      </ul>
    </div>
  );
}
