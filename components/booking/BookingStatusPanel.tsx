"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineArrowPath,
  HiOutlineQuestionMarkCircle,
} from "react-icons/hi2";
import { Button } from "@/components/ui/Button";
import { BookingSummary } from "./BookingSummary";
import { buildUtcIso } from "@/lib/utils/datetime";
import type { BookingDraftState } from "@/lib/redux/slices/bookingDraftSlice";
import { cn } from "@/lib/utils/cn";

interface BookingStatusPanelProps {
  draft: BookingDraftState;
  onRetrySameKey: () => void;
  onChangeSelection: () => void;
}

export function BookingStatusPanel({
  draft,
  onRetrySameKey,
  onChangeSelection,
}: BookingStatusPanelProps) {
  if (!draft.date || !draft.slotEnd || !draft.startsAt) return null;
  const endsAtIso = buildUtcIso(draft.date, draft.slotEnd);

  const summary = (
    <BookingSummary
      serviceName={draft.serviceName ?? ""}
      providerName={draft.providerName ?? ""}
      date={draft.date}
      startsAt={draft.startsAt}
      endsAtDisplay={endsAtIso}
      priceMinorUnits={draft.priceMinorUnits ?? 0}
    />
  );

  if (draft.status === "submitting") {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex flex-col items-center gap-4 rounded-xl bg-surface/90 px-6 py-12 text-center shadow-sm ring-1 ring-border/80"
      >
        <span
          className="h-10 w-10 animate-spin rounded-full border-2 border-accent border-t-transparent"
          aria-hidden="true"
        />
        <div>
          <p className="text-xl font-semibold text-ink">Confirming your booking…</p>
          <p className="mt-1 text-sm text-ink-soft">
            This can take a few seconds — please don&apos;t close this page.
          </p>
        </div>
      </div>
    );
  }

  const panels: Record<
    "success" | "conflict" | "uncertain" | "error",
    { icon: typeof HiOutlineCheckCircle; iconClass: string; shell: string; title: string; body: ReactNode }
  > = {
    success: {
      icon: HiOutlineCheckCircle,
      iconClass: "text-success",
      shell: "bg-success-soft/40 ring-success/20",
      title: "Booking confirmed",
      body: (
        <>
          <p className="mt-1 text-sm text-ink-soft">We&apos;ve sent a confirmation to {draft.email}.</p>
          {draft.confirmedBookingId && (
            <p className="mt-3 text-xs uppercase tracking-wide text-ink-faint">
              Reference{" "}
              <span className="font-mono normal-case text-ink">{draft.confirmedBookingId}</span>
            </p>
          )}
        </>
      ),
    },
    conflict: {
      icon: HiOutlineExclamationTriangle,
      iconClass: "text-warning",
      shell: "bg-warning-soft/50 ring-warning/20",
      title: "That time just got booked",
      body: <p className="mt-1 max-w-md text-sm text-ink-soft">{draft.statusMessage}</p>,
    },
    uncertain: {
      icon: HiOutlineQuestionMarkCircle,
      iconClass: "text-warning",
      shell: "bg-warning-soft/50 ring-warning/20",
      title: "We couldn't confirm your booking",
      body: (
        <p className="mt-1 max-w-md text-sm text-ink-soft">
          {draft.statusMessage} Your details have been saved — retrying uses the same request, so it
          will never create a duplicate booking.
        </p>
      ),
    },
    error: {
      icon: HiOutlineExclamationTriangle,
      iconClass: "text-danger",
      shell: "bg-danger-soft/50 ring-danger/20",
      title: "We couldn't complete this booking",
      body: <p className="mt-1 max-w-md text-sm text-ink-soft">{draft.statusMessage}</p>,
    },
  };

  if (draft.status === "success" || draft.status === "conflict" || draft.status === "uncertain" || draft.status === "error") {
    const panel = panels[draft.status];
    const Icon = panel.icon;
    return (
      <div className="flex flex-col gap-5">
        <div
          className={cn(
            "flex flex-col items-center gap-3 rounded-xl px-6 py-10 text-center shadow-sm ring-1",
            panel.shell,
          )}
        >
          <Icon className={cn("size-10", panel.iconClass)} aria-hidden="true" />
          <div>
            <h2 className="text-2xl font-semibold text-ink">{panel.title}</h2>
            {panel.body}
          </div>
        </div>

        {(draft.status === "success" || draft.status === "uncertain") && summary}

        <div className="flex flex-wrap justify-center gap-3">
          {draft.status === "success" && (
            <Link href="/">
              <Button variant="secondary">Back to all services</Button>
            </Link>
          )}
          {draft.status === "conflict" && (
            <Button onClick={onChangeSelection}>Choose another time</Button>
          )}
          {(draft.status === "uncertain" || draft.status === "error") && (
            <>
              <Button onClick={onRetrySameKey}>
                <HiOutlineArrowPath aria-hidden="true" />
                {draft.status === "uncertain" ? "Check / retry booking" : "Try again"}
              </Button>
              <Button variant="secondary" onClick={onChangeSelection}>
                Choose a different time
              </Button>
            </>
          )}
        </div>
      </div>
    );
  }

  return null;
}
