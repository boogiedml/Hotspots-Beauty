import { baseApi } from "./baseApi";
import type {
  AvailabilityCalendarRequest,
  AvailabilityCalendarResponse,
  AvailableSlotsRequest,
  AvailableSlotsResponse,
  BookingRequestPayload,
  BookingResponse,
} from "@/lib/types/api";

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getAvailabilityCalendar: builder.query<
      AvailabilityCalendarResponse,
      { providerId: string; body: AvailabilityCalendarRequest }
    >({
      query: ({ providerId, body }) => ({
        url: `/api/v1/fe/hiring/providers/${providerId}/availability-calendar`,
        method: "POST",
        body,
      }),
    }),
    getAvailableSlots: builder.query<
      AvailableSlotsResponse,
      { providerId: string; body: AvailableSlotsRequest }
    >({
      query: ({ providerId, body }) => ({
        url: `/api/v1/fe/hiring/providers/${providerId}/available-slots`,
        method: "POST",
        body,
      }),
    }),
    createBooking: builder.mutation<BookingResponse, { providerId: string; body: BookingRequestPayload }>({
      query: ({ providerId, body }) => ({
        url: `/api/v1/fe/hiring/providers/${providerId}/bookings`,
        method: "POST",
        body,
      }),
      extraOptions: { maxRetries: 0 },
    }),
  }),
});

export const {
  useLazyGetAvailabilityCalendarQuery,
  useLazyGetAvailableSlotsQuery,
  useCreateBookingMutation,
} = bookingApi;
