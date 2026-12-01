"use client";

import { useCallback, useMemo } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { majorToMinor } from "@/lib/utils/currency";
import type { ListServicesRequest } from "@/lib/types/api";

const DEFAULT_PER_PAGE = 12;

export interface DiscoveryFiltersState {
  categoryIds: string[];
  minPrice: string;
  maxPrice: string;
  search: string;
  page: number;
  perPage: number;
}

export function useServiceDiscoveryFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const state: DiscoveryFiltersState = useMemo(() => {
    const categories = searchParams.get("categories");
    return {
      categoryIds: categories ? categories.split(",").filter(Boolean) : [],
      minPrice: searchParams.get("minPrice") ?? "",
      maxPrice: searchParams.get("maxPrice") ?? "",
      search: searchParams.get("q") ?? "",
      page: Number(searchParams.get("page") ?? "1") || 1,
      perPage: Number(searchParams.get("perPage") ?? String(DEFAULT_PER_PAGE)) || DEFAULT_PER_PAGE,
    };
  }, [searchParams]);

  const updateParams = useCallback(
    (updates: Record<string, string | null>) => {
      const params = new URLSearchParams(searchParams.toString());
      Object.entries(updates).forEach(([key, value]) => {
        if (value === null || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      });
      const query = params.toString();
      router.push(query ? `${pathname}?${query}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const toggleCategory = useCallback(
    (categoryId: string) => {
      const next = state.categoryIds.includes(categoryId)
        ? state.categoryIds.filter((id) => id !== categoryId)
        : [...state.categoryIds, categoryId];
      updateParams({ categories: next.length ? next.join(",") : null, page: null });
    },
    [state.categoryIds, updateParams],
  );

  const setPriceRange = useCallback(
    (min: string, max: string) => {
      updateParams({ minPrice: min || null, maxPrice: max || null, page: null });
    },
    [updateParams],
  );

  const setSearch = useCallback(
    (value: string) => {
      updateParams({ q: value || null });
    },
    [updateParams],
  );

  const setPage = useCallback(
    (page: number) => {
      updateParams({ page: page > 1 ? String(page) : null });
    },
    [updateParams],
  );

  const clearFilters = useCallback(() => {
    router.push(pathname, { scroll: false });
  }, [pathname, router]);

  const apiRequest: ListServicesRequest = useMemo(() => {
    const filters: NonNullable<ListServicesRequest["filters"]> = {};
    if (state.categoryIds.length) filters.categoryIds = state.categoryIds;

    const min = state.minPrice ? majorToMinor(Number(state.minPrice)) : undefined;
    const max = state.maxPrice ? majorToMinor(Number(state.maxPrice)) : undefined;
    const hasMin = min !== undefined && !Number.isNaN(min);
    const hasMax = max !== undefined && !Number.isNaN(max);
    if (hasMin || hasMax) {
      filters.price = {
        ...(hasMin ? { min } : {}),
        ...(hasMax ? { max } : {}),
      };
    }

    return {
      filters: Object.keys(filters).length ? filters : undefined,
      pagination: { page: state.page, perPage: state.perPage },
    };
  }, [state]);

  const hasActiveFilters = Boolean(
    state.categoryIds.length || state.minPrice || state.maxPrice || state.search,
  );

  return {
    state,
    apiRequest,
    toggleCategory,
    setPriceRange,
    setSearch,
    setPage,
    clearFilters,
    hasActiveFilters,
  };
}
