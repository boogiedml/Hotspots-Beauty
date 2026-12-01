"use client";

import { useMemo } from "react";
import { FiFilter, FiX } from "react-icons/fi";
import { useListServicesQuery } from "@/lib/redux/api/servicesApi";
import { useServiceDiscoveryFilters } from "@/lib/hooks/useServiceDiscoveryFilters";
import { CategoryFilter } from "./CategoryFilter";
import { PriceRangeFilter } from "./PriceRangeFilter";
import { SearchInput } from "./SearchInput";
import { ServiceGrid } from "./ServiceGrid";
import { Pagination } from "./Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Button } from "@/components/ui/Button";
import { toFriendlyError } from "@/lib/utils/apiError";

export function ServiceDiscovery() {
  const { state, apiRequest, toggleCategory, setPriceRange, setSearch, setPage, clearFilters, hasActiveFilters } =
    useServiceDiscoveryFilters();

  const { data, isLoading, isFetching, isError, error, refetch } = useListServicesQuery(apiRequest);

  const searchTerm = state.search.trim().toLowerCase();
  const visibleServices = useMemo(() => {
    const services = data?.data ?? [];
    if (!searchTerm) return services;
    return services.filter((service) => service.name.toLowerCase().includes(searchTerm));
  }, [data, searchTerm]);

  const friendlyError = isError ? toFriendlyError(error) : null;
  const showSkeleton = isLoading || isFetching;

  const resultSummary = (() => {
    if (showSkeleton) return "Loading services…";
    if (friendlyError) return "";
    if (!data) return "";
    if (searchTerm) {
      return `${visibleServices.length} of ${data.data.length} services on this page match "${state.search}"`;
    }
    return `${data.pagination.total} service${data.pagination.total === 1 ? "" : "s"} found`;
  })();

  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <section className="mb-10 max-w-2xl">
        <p className="text-sm font-medium uppercase tracking-wide text-accent">Hotspots Beauty</p>
        <h1 className="mt-2 text-4xl leading-tight font-brush text-ink sm:text-5xl">
          Discover beauty &amp; wellness, booked with ease
        </h1>
        <p className="mt-4 text-base text-ink-soft">
          Browse trusted providers across hair, skin, nails and more — then book an appointment
          in minutes.
        </p>
      </section>

      <section
        aria-label="Filter services"
        className="mb-8 flex flex-col gap-4 rounded-lg border border-border bg-surface p-5"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex flex-1 flex-col gap-3">
            <h2 className="flex items-center gap-2 text-sm font-semibold text-ink">
              <FiFilter aria-hidden="true" /> Categories
            </h2>
            <CategoryFilter selected={state.categoryIds} onToggle={toggleCategory} />
          </div>
          <SearchInput value={state.search} onChange={setSearch} />
        </div>
        <div className="flex flex-wrap items-end justify-between gap-4 border-t border-border pt-4">
          <PriceRangeFilter min={state.minPrice} max={state.maxPrice} onChange={setPriceRange} />
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <FiX aria-hidden="true" /> Clear filters
            </Button>
          )}
        </div>
      </section>

      <p className="mb-4 text-sm text-ink-soft" aria-live="polite">
        {resultSummary}
      </p>

      {friendlyError ? (
        <ErrorState message={friendlyError.message} onRetry={refetch} />
      ) : !showSkeleton && visibleServices.length === 0 ? (
        <EmptyState
          title="No services match your filters"
          description="Try adjusting or clearing your filters to see more results."
          action={
            hasActiveFilters ? (
              <Button variant="secondary" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <>
          <ServiceGrid services={visibleServices} isLoading={showSkeleton} />
          {data && !showSkeleton && (
            <Pagination page={data.pagination.page} totalPages={data.pagination.totalPages} onPageChange={setPage} />
          )}
        </>
      )}
    </div>
  );
}
