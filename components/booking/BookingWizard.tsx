"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  HiOutlineArrowLeft,
  HiOutlineCalendarDays,
  HiOutlineCheck,
  HiOutlineClock,
  HiOutlineEnvelope,
  HiOutlinePencilSquare,
} from "react-icons/hi2";
import { useGetServiceByIdQuery } from "@/lib/redux/api/servicesApi";
import { useAppDispatch, useAppSelector, useAppStore } from "@/lib/redux/hooks";
import {
  bookingAttemptStarted,
  draftCleared,
  emailChanged,
  statusReset,
} from "@/lib/redux/slices/bookingDraftSlice";
import type { BookingDraftState } from "@/lib/redux/slices/bookingDraftSlice";
import { useBookingSubmission } from "@/lib/hooks/useBookingSubmission";
import { generateIdempotencyKey } from "@/lib/utils/idempotency";
import { buildUtcIso, formatDateLongFromDateKey, formatTime } from "@/lib/utils/datetime";
import { formatPrice } from "@/lib/utils/currency";
import { toFriendlyError } from "@/lib/utils/apiError";
import { cn } from "@/lib/utils/cn";
import { Skeleton } from "@/components/ui/Skeleton";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/Button";
import { AvailabilityCalendar } from "./AvailabilityCalendar";
import { TimeSlotPicker } from "./TimeSlotPicker";
import { BookingSummary } from "./BookingSummary";
import { BookingForm } from "./BookingForm";
import { BookingStatusPanel } from "./BookingStatusPanel";
import type { TimeSlot } from "@/lib/types/api";

type WizardStep = "date" | "slot" | "details";

const STEPS: WizardStep[] = ["date", "slot", "details"];

const STEP_META: Record<
  WizardStep,
  { label: string; title: string; description: string; icon: typeof HiOutlineCalendarDays }
> = {
  date: {
    label: "Date",
    title: "Pick a date",
    description: "Choose an available day that works for you.",
    icon: HiOutlineCalendarDays,
  },
  slot: {
    label: "Time",
    title: "Choose a time",
    description: "Times are shown in your local timezone.",
    icon: HiOutlineClock,
  },
  details: {
    label: "Confirm",
    title: "Confirm your booking",
    description: "Review the details and add your email to finish.",
    icon: HiOutlineEnvelope,
  },
};

function draftBelongsToService(draft: BookingDraftState, serviceId: string): boolean {
  return draft.serviceId === null || draft.serviceId === serviceId;
}

function shouldDiscardPersistedDraft(draft: BookingDraftState, serviceId: string): boolean {
  if (draft.status === "success") return true;
  return draft.serviceId != null && draft.serviceId !== serviceId;
}

function initialStepFor(draft: BookingDraftState, serviceId: string): WizardStep {
  if (shouldDiscardPersistedDraft(draft, serviceId)) return "date";
  if (draft.slotStart && draft.date) return "details";
  if (draft.date) return "slot";
  return "date";
}

function resetLocalWizardState(
  setStep: (step: WizardStep) => void,
  setSelectedDate: (date: string | null) => void,
  setSelectedSlot: (slot: TimeSlot | null) => void,
  setCalendarMonth: (month: number) => void,
  setCalendarYear: (year: number) => void,
) {
  const now = new Date();
  setStep("date");
  setSelectedDate(null);
  setSelectedSlot(null);
  setCalendarMonth(now.getUTCMonth() + 1);
  setCalendarYear(now.getUTCFullYear());
}

function stepIndex(step: WizardStep | "result"): number {
  if (step === "result") return STEPS.length - 1;
  return STEPS.indexOf(step);
}

export function BookingWizard({ serviceId }: { serviceId: string }) {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const draft = useAppSelector((state) => state.bookingDraft);
  const { data: service, isLoading, isError, error, refetch } = useGetServiceByIdQuery(serviceId);

  const discardPersistedDraftRef = useRef(shouldDiscardPersistedDraft(draft, serviceId));
  const resumeDraft = discardPersistedDraftRef.current ? null : draft;

  const [step, setStep] = useState<WizardStep>(() => initialStepFor(draft, serviceId));
  const [selectedDate, setSelectedDate] = useState<string | null>(() => resumeDraft?.date ?? null);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(() =>
    resumeDraft?.slotStart && resumeDraft.slotEnd
      ? { start: resumeDraft.slotStart, end: resumeDraft.slotEnd }
      : null,
  );
  const [calendarMonth, setCalendarMonth] = useState<number>(() => {
    const reference = resumeDraft?.date ? new Date(`${resumeDraft.date}T00:00:00Z`) : new Date();
    return reference.getUTCMonth() + 1;
  });
  const [calendarYear, setCalendarYear] = useState<number>(() => {
    const reference = resumeDraft?.date ? new Date(`${resumeDraft.date}T00:00:00Z`) : new Date();
    return reference.getUTCFullYear();
  });

  useEffect(() => {
    const current = store.getState().bookingDraft;
    if (shouldDiscardPersistedDraft(current, serviceId)) {
      dispatch(draftCleared());
      resetLocalWizardState(setStep, setSelectedDate, setSelectedSlot, setCalendarMonth, setCalendarYear);
    }
    discardPersistedDraftRef.current = false;
  }, [dispatch, serviceId, store]);

  useEffect(() => {
    return () => {
      if (store.getState().bookingDraft.status === "success") {
        dispatch(draftCleared());
      }
    };
  }, [dispatch, store]);

  const { submit } = useBookingSubmission(draft.providerId ?? service?.provider.id ?? "");

  if (isLoading) {
    return (
      <div className="relative overflow-hidden">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-56 bg-gradient-to-b from-accent-soft/80 to-transparent" />
        <div className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
          <Skeleton className="h-4 w-40" />
          <Skeleton className="mt-6 h-10 w-2/3" />
          <Skeleton className="mt-3 h-5 w-1/2" />
          <Skeleton className="mt-8 h-12 w-full rounded-full" />
          <Skeleton className="mt-8 h-80 w-full rounded-lg" />
        </div>
      </div>
    );
  }

  if (isError || !service) {
    const friendly = toFriendlyError(error);
    if (friendly.kind === "notFound") {
      return (
        <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            title="This service couldn't be found"
            description="It may have been removed or the link may be incorrect."
            action={
              <Link href="/">
                <Button variant="secondary" size="sm">
                  <HiOutlineArrowLeft aria-hidden="true" /> Back to all services
                </Button>
              </Link>
            }
          />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={friendly.message} onRetry={refetch} />
      </div>
    );
  }

  const effectiveStep: WizardStep | "result" =
    !discardPersistedDraftRef.current &&
    draftBelongsToService(draft, serviceId) &&
    draft.status !== "idle"
      ? "result"
      : step;

  const activeIndex = stepIndex(effectiveStep);
  const currentStepMeta = STEP_META[effectiveStep === "result" ? "details" : effectiveStep];
  const StepIcon = currentStepMeta.icon;

  function proceedToDetails(date: string, slot: TimeSlot) {
    const startsAt = buildUtcIso(date, slot.start);
    const isSameAttempt =
      draft.serviceId === serviceId && draft.startsAt === startsAt && Boolean(draft.idempotencyKey);
    const idempotencyKey = isSameAttempt ? (draft.idempotencyKey as string) : generateIdempotencyKey();

    dispatch(
      bookingAttemptStarted({
        serviceId: service!.id,
        serviceName: service!.name,
        providerId: service!.provider.id,
        providerName: service!.provider.name,
        priceMinorUnits: service!.price,
        date,
        slotStart: slot.start,
        slotEnd: slot.end,
        startsAt,
        idempotencyKey,
      }),
    );
    setStep("details");
  }

  function handleSelectDate(date: string) {
    setSelectedDate(date);
    setSelectedSlot(null);
    setStep("slot");
  }

  function handleSelectSlot(slot: TimeSlot) {
    if (!selectedDate) return;
    setSelectedSlot(slot);
    proceedToDetails(selectedDate, slot);
  }

  function handleChangeTime() {
    dispatch(statusReset());
    setStep("slot");
  }

  function handleChangeDate() {
    dispatch(statusReset());
    setSelectedSlot(null);
    setStep("date");
  }

  function handleSubmitBooking(email: string) {
    if (!draft.serviceId || !draft.idempotencyKey || !draft.startsAt) return;
    dispatch(emailChanged(email));
    void submit({
      serviceId: draft.serviceId,
      idempotencyKey: draft.idempotencyKey,
      startsAt: draft.startsAt,
      email,
    });
  }

  function handleRetrySameKey() {
    if (!draft.serviceId || !draft.idempotencyKey || !draft.startsAt) return;
    void submit({
      serviceId: draft.serviceId,
      idempotencyKey: draft.idempotencyKey,
      startsAt: draft.startsAt,
      email: draft.email,
    });
  }

  const selectedTimeLabel =
    selectedDate && selectedSlot
      ? `${formatTime(buildUtcIso(selectedDate, selectedSlot.start))} – ${formatTime(buildUtcIso(selectedDate, selectedSlot.end))}`
      : draft.date && draft.slotStart && draft.slotEnd
        ? `${formatTime(buildUtcIso(draft.date, draft.slotStart))} – ${formatTime(buildUtcIso(draft.date, draft.slotEnd))}`
        : null;

  return (
    <div className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-accent-soft/90 via-accent-soft/35 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute -right-16 top-24 h-40 w-40 rounded-full bg-accent/5 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        <Link
          href={`/services/${serviceId}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft transition-colors hover:text-accent"
        >
          <HiOutlineArrowLeft className="size-4" aria-hidden="true" />
          Back to service
        </Link>

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">Booking</p>
            <h1 className="mt-2 font-brush text-4xl leading-none text-ink sm:text-5xl">
              Book your appointment
            </h1>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-ink-soft">
              <span className="font-medium text-ink">{service.name}</span>
              <span className="text-ink-faint"> · </span>
              with {service.provider.name}
            </p>
          </div>
          <p className="rounded-md bg-surface/80 px-3 py-2 text-sm font-semibold text-accent shadow-sm shadow-accent/5 ring-1 ring-border/80 backdrop-blur">
            {formatPrice(service.price)}
          </p>
        </div>

        {effectiveStep !== "result" && (
          <ol className="mt-8 flex items-center gap-0" aria-label="Booking progress">
            {STEPS.map((s, index) => {
              const isComplete = index < activeIndex;
              const isCurrent = index === activeIndex;
              return (
                <li key={s} className={cn("flex items-center", index < STEPS.length - 1 && "flex-1")}>
                  <div className="flex flex-col items-center gap-2">
                    <span
                      className={cn(
                        "flex size-9 items-center justify-center rounded-full text-sm font-semibold transition-all duration-200",
                        isComplete && "bg-accent text-accent-contrast",
                        isCurrent && "bg-accent text-accent-contrast ring-4 ring-accent-soft",
                        !isComplete && !isCurrent && "bg-surface text-ink-faint ring-1 ring-border",
                      )}
                      aria-current={isCurrent ? "step" : undefined}
                    >
                      {isComplete ? <HiOutlineCheck className="size-4" aria-hidden="true" /> : index + 1}
                    </span>
                    <span
                      className={cn(
                        "text-[11px] font-semibold uppercase tracking-[0.12em]",
                        isCurrent || isComplete ? "text-ink" : "text-ink-faint",
                      )}
                    >
                      {STEP_META[s].label}
                    </span>
                  </div>
                  {index < STEPS.length - 1 && (
                    <div
                      className={cn(
                        "mx-3 mb-6 h-0.5 flex-1 rounded-full transition-colors duration-300",
                        index < activeIndex ? "bg-accent" : "bg-border",
                      )}
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        )}

        <section className="mt-8" aria-labelledby="wizard-step-title">
          {effectiveStep !== "result" && (
            <div className="mb-6 flex items-start gap-3">
              <span className="mt-0.5 flex size-10 shrink-0 items-center justify-center rounded-full bg-accent-soft text-accent">
                <StepIcon className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 id="wizard-step-title" className="text-xl font-semibold text-ink">
                  {currentStepMeta.title}
                </h2>
                <p className="mt-1 text-sm text-ink-soft">{currentStepMeta.description}</p>
              </div>
            </div>
          )}

          {(effectiveStep === "slot" || effectiveStep === "details") && (selectedDate || draft.date) && (
            <div className="mb-5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleChangeDate}
                className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm text-ink shadow-sm ring-1 ring-border transition-colors hover:ring-accent"
              >
                <HiOutlineCalendarDays className="size-4 text-accent" aria-hidden="true" />
                {formatDateLongFromDateKey(selectedDate ?? draft.date!)}
                <HiOutlinePencilSquare className="size-3.5 text-ink-faint" aria-hidden="true" />
                <span className="sr-only">Change date</span>
              </button>
              {effectiveStep === "details" && selectedTimeLabel && (
                <button
                  type="button"
                  onClick={handleChangeTime}
                  className="inline-flex items-center gap-2 rounded-full bg-surface px-3 py-1.5 text-sm text-ink shadow-sm ring-1 ring-border transition-colors hover:ring-accent"
                >
                  <HiOutlineClock className="size-4 text-accent" aria-hidden="true" />
                  {selectedTimeLabel}
                  <HiOutlinePencilSquare className="size-3.5 text-ink-faint" aria-hidden="true" />
                  <span className="sr-only">Change time</span>
                </button>
              )}
            </div>
          )}

          <div key={effectiveStep} className="wizard-enter">
            {effectiveStep === "date" && (
              <AvailabilityCalendar
                providerId={service.provider.id}
                serviceId={service.id}
                month={calendarMonth}
                year={calendarYear}
                onMonthChange={(month, year) => {
                  setCalendarMonth(month);
                  setCalendarYear(year);
                }}
                selectedDate={selectedDate}
                onSelectDate={handleSelectDate}
              />
            )}

            {effectiveStep === "slot" && selectedDate && (
              <TimeSlotPicker
                providerId={service.provider.id}
                serviceId={service.id}
                date={selectedDate}
                selectedSlot={selectedSlot}
                onSelectSlot={handleSelectSlot}
              />
            )}

            {effectiveStep === "details" && draft.date && draft.slotEnd && (
              <div className="flex flex-col gap-6">
                <BookingSummary
                  serviceName={draft.serviceName ?? service.name}
                  providerName={draft.providerName ?? service.provider.name}
                  date={draft.date}
                  startsAt={draft.startsAt ?? ""}
                  endsAtDisplay={buildUtcIso(draft.date, draft.slotEnd)}
                  priceMinorUnits={draft.priceMinorUnits ?? service.price}
                />
                <BookingForm
                  initialEmail={draft.email}
                  isSubmitting={draft.status === "submitting"}
                  onSubmit={handleSubmitBooking}
                />
              </div>
            )}

            {effectiveStep === "result" && (
              <BookingStatusPanel
                draft={draft}
                onRetrySameKey={handleRetrySameKey}
                onChangeSelection={handleChangeTime}
              />
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
