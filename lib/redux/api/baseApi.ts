import { createApi, fetchBaseQuery, retry } from "@reduxjs/toolkit/query/react";
import type { FetchBaseQueryError } from "@reduxjs/toolkit/query";

const rawBaseQuery = fetchBaseQuery({
  baseUrl: process.env.NEXT_PUBLIC_API_BASE_URL,
});

function isTransientError(error: FetchBaseQueryError): boolean {
  if (error.status === "FETCH_ERROR" || error.status === "TIMEOUT_ERROR") {
    return true;
  }
  return typeof error.status === "number" && error.status >= 500;
}

const baseQueryWithRetry = retry(
  async (args, api, extraOptions) => {
    const result = await rawBaseQuery(args, api, extraOptions);
    if (result.error && !isTransientError(result.error)) {
      retry.fail(result.error);
    }
    return result;
  },
  { maxRetries: 2 },
);

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithRetry,
  tagTypes: ["Service", "Category", "Provider"],
  endpoints: () => ({}),
});
