import { baseApi } from "./baseApi";
import type { ListServicesRequest, ListServicesResponse, ServiceDetail } from "@/lib/types/api";

export const servicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listServices: builder.query<ListServicesResponse, ListServicesRequest>({
      query: (body) => ({
        url: "/api/v1/fe/hiring/services/list",
        method: "POST",
        body,
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((service) => ({ type: "Service" as const, id: service.id })),
              { type: "Service" as const, id: "LIST" },
            ]
          : [{ type: "Service" as const, id: "LIST" }],
    }),
    getServiceById: builder.query<ServiceDetail, string>({
      query: (id) => ({ url: `/api/v1/fe/hiring/services/${id}` }),
      providesTags: (_result, _error, id) => [{ type: "Service", id }],
    }),
  }),
});

export const { useListServicesQuery, useGetServiceByIdQuery } = servicesApi;
