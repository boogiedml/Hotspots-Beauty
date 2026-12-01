"use client";

import { useCallback } from "react";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";
import type { SerializedError } from "@reduxjs/toolkit";
import { useAppDispatch } from "@/lib/redux/hooks";
import { useCreateBookingMutation } from "@/lib/redux/api/bookingApi";
import {
  submissionStarted,
  submissionSucceeded,
  submissionConflicted,
  submissionWasUncertain,
  submissionFailed,
} from "@/lib/redux/slices/bookingDraftSlice";
import { isUncertainOutcome, toFriendlyError } from "@/lib/utils/apiError";
import type { BookingRequestPayload } from "@/lib/types/api";

const SUBMIT_TIMEOUT_MS = 15000;

export function useBookingSubmission(providerId: string) {
  const dispatch = useAppDispatch();
  const [createBooking] = useCreateBookingMutation();

  const submit = useCallback(
    async (body: BookingRequestPayload) => {
      dispatch(submissionStarted());
      const request = createBooking({ providerId, body });
      const timeoutId = setTimeout(() => request.abort(), SUBMIT_TIMEOUT_MS);

      try {
        const result = await request.unwrap();
        dispatch(submissionSucceeded({ bookingId: result.id }));
      } catch (rawError) {
        const friendly = toFriendlyError(rawError as FetchBaseQueryError | SerializedError);
        if (friendly.kind === "conflict") {
          dispatch(submissionConflicted(friendly.message));
        } else if (isUncertainOutcome(friendly.kind)) {
          dispatch(submissionWasUncertain(friendly.message));
        } else {
          dispatch(submissionFailed(friendly.message));
        }
      } finally {
        clearTimeout(timeoutId);
      }
    },
    [createBooking, dispatch, providerId],
  );

  return { submit };
}
