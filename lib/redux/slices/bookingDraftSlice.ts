import { createSlice, type PayloadAction } from "@reduxjs/toolkit";

export type BookingStatus = "idle" | "submitting" | "success" | "conflict" | "uncertain" | "error";

export interface BookingDraftState {
  serviceId: string | null;
  serviceName: string | null;
  providerId: string | null;
  providerName: string | null;
  priceMinorUnits: number | null;
  date: string | null;
  slotStart: string | null;
  slotEnd: string | null;
  startsAt: string | null;
  email: string;
  idempotencyKey: string | null;
  status: BookingStatus;
  statusMessage: string | null;
  confirmedBookingId: string | null;
}

export const STORAGE_KEY = "hsb.bookingDraft.v1";

export const initialBookingDraftState: BookingDraftState = {
  serviceId: null,
  serviceName: null,
  providerId: null,
  providerName: null,
  priceMinorUnits: null,
  date: null,
  slotStart: null,
  slotEnd: null,
  startsAt: null,
  email: "",
  idempotencyKey: null,
  status: "idle",
  statusMessage: null,
  confirmedBookingId: null,
};

function readPersistedState(): BookingDraftState {
  if (typeof window === "undefined") return initialBookingDraftState;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialBookingDraftState;
    const parsed = JSON.parse(raw) as Partial<BookingDraftState>;
    const status: BookingStatus = parsed.status === "submitting" ? "uncertain" : (parsed.status ?? "idle");
    return { ...initialBookingDraftState, ...parsed, status };
  } catch {
    return initialBookingDraftState;
  }
}

export interface StartBookingAttemptPayload {
  serviceId: string;
  serviceName: string;
  providerId: string;
  providerName: string;
  priceMinorUnits: number;
  date: string;
  slotStart: string;
  slotEnd: string;
  startsAt: string;
  idempotencyKey: string;
}

const bookingDraftSlice = createSlice({
  name: "bookingDraft",
  initialState: readPersistedState(),
  reducers: {
    bookingAttemptStarted(state, action: PayloadAction<StartBookingAttemptPayload>) {
      return {
        ...state,
        ...action.payload,
        email: state.email,
        status: "idle",
        statusMessage: null,
        confirmedBookingId: null,
      };
    },
    emailChanged(state, action: PayloadAction<string>) {
      state.email = action.payload;
    },
    submissionStarted(state) {
      state.status = "submitting";
      state.statusMessage = null;
    },
    submissionSucceeded(state, action: PayloadAction<{ bookingId: string }>) {
      state.status = "success";
      state.confirmedBookingId = action.payload.bookingId;
      state.statusMessage = null;
    },
    submissionConflicted(state, action: PayloadAction<string>) {
      state.status = "conflict";
      state.statusMessage = action.payload;
    },
    submissionWasUncertain(state, action: PayloadAction<string>) {
      state.status = "uncertain";
      state.statusMessage = action.payload;
    },
    submissionFailed(state, action: PayloadAction<string>) {
      state.status = "error";
      state.statusMessage = action.payload;
    },
    statusReset(state) {
      state.status = "idle";
      state.statusMessage = null;
    },
    draftCleared() {
      return initialBookingDraftState;
    },
  },
});

export const {
  bookingAttemptStarted,
  emailChanged,
  submissionStarted,
  submissionSucceeded,
  submissionConflicted,
  submissionWasUncertain,
  submissionFailed,
  statusReset,
  draftCleared,
} = bookingDraftSlice.actions;

export default bookingDraftSlice.reducer;
