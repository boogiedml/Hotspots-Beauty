import { baseApi } from "./baseApi";
import type { ListProvidersRequest, ListProvidersResponse, ProviderDetail } from "@/lib/types/api";

export const providersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listProviders: builder.query<ListProvidersResponse, ListProvidersRequest | undefined>({
      query: (body) => ({
        url: "/api/v1/fe/hiring/providers/list",
        method: "POST",
        body: body ?? {},
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((provider) => ({ type: "Provider" as const, id: provider.id })),
              { type: "Provider" as const, id: "LIST" },
            ]
          : [{ type: "Provider" as const, id: "LIST" }],
    }),
    getProviderById: builder.query<ProviderDetail, string>({
      query: (id) => ({ url: `/api/v1/fe/hiring/providers/${id}` }),
      providesTags: (_result, _error, id) => [{ type: "Provider", id }],
    }),
  }),
});

export const { useListProvidersQuery, useGetProviderByIdQuery, useLazyGetProviderByIdQuery } = providersApi;
