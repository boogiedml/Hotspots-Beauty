"use client";

import { useFormik } from "formik";
import { HiOutlineEnvelope } from "react-icons/hi2";
import { Button } from "@/components/ui/Button";
import { bookingFormSchema, initialBookingFormValues } from "@/lib/validation/bookingSchema";

export function BookingForm({
  initialEmail,
  isSubmitting,
  onSubmit,
}: {
  initialEmail: string;
  isSubmitting: boolean;
  onSubmit: (email: string) => void;
}) {
  const formik = useFormik({
    initialValues: { email: initialEmail || initialBookingFormValues.email },
    validationSchema: bookingFormSchema,
    onSubmit: (values) => onSubmit(values.email.trim()),
  });

  const showError = Boolean(formik.touched.email && formik.errors.email);

  return (
    <form onSubmit={formik.handleSubmit} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="email" className="text-sm font-semibold text-ink">
          Email for confirmation
        </label>
        <div className="relative">
          <HiOutlineEnvelope
            className="pointer-events-none absolute left-3.5 top-1/2 size-5 -translate-y-1/2 text-ink-faint"
            aria-hidden="true"
          />
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formik.values.email}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            aria-invalid={showError}
            aria-describedby={showError ? "email-error" : "email-hint"}
            disabled={isSubmitting}
            placeholder="you@example.com"
            className="h-12 w-full rounded-lg border-0 bg-surface pl-11 pr-4 text-sm text-ink shadow-sm ring-1 ring-border placeholder:text-ink-faint transition-[box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent disabled:opacity-60"
          />
        </div>
        {showError ? (
          <p id="email-error" role="alert" className="text-sm text-danger">
            {formik.errors.email}
          </p>
        ) : (
          <p id="email-hint" className="text-xs text-ink-soft">
            We&apos;ll send your booking details here. No account needed.
          </p>
        )}
      </div>

      <Button type="submit" size="lg" isLoading={isSubmitting} disabled={isSubmitting} className="w-full sm:w-auto">
        {isSubmitting ? "Confirming your booking…" : "Confirm booking"}
      </Button>
    </form>
  );
}
