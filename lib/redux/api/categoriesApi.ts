import { baseApi } from "./baseApi";
import type { ListCategoriesRequest, ListCategoriesResponse } from "@/lib/types/api";

export const categoriesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    listCategories: builder.query<ListCategoriesResponse, ListCategoriesRequest | undefined>({
      query: (body) => ({
        url: "/api/v1/fe/hiring/services-categories/list",
        method: "POST",
        body: body ?? {},
      }),
      providesTags: (result) =>
        result
          ? [
              ...result.data.map((category) => ({ type: "Category" as const, id: category.id })),
              { type: "Category" as const, id: "LIST" },
            ]
          : [{ type: "Category" as const, id: "LIST" }],
    }),
  }),
});

export const { useListCategoriesQuery } = categoriesApi;
