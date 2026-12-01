"use client";

import { useEffect, useMemo, useState } from "react";
import { HiOutlineAdjustmentsHorizontal, HiOutlineXMark } from "react-icons/hi2";
import { useListServicesQuery } from "@/lib/redux/api/servicesApi";
import { useServiceDiscoveryFilters } from "@/lib/hooks/useServiceDiscoveryFilters";
import { CategoryFilter } from "./CategoryFilter";
import { PriceRangeFilter } from "./PriceRangeFilter";
import { SearchInput } from "./SearchInput";
import { ServiceGrid } from "./ServiceGrid";
import { Pagination } from "./Pagination";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { Skeleton } from "@/components/ui/Skeleton";
import { Button } from "@/components/ui/Button";
import { toFriendlyError } from "@/lib/utils/apiError";
import { cn } from "@/lib/utils/cn";

interface FilterDraft {
  categoryIds: string[];
  minPrice: string;
  maxPrice: string;
}

function countFilters(draft: FilterDraft): number {
  const hasPrice = Boolean(draft.minPrice || draft.maxPrice);
  return draft.categoryIds.length + (hasPrice ? 1 : 0);
}

export function ServiceDiscovery() {
  const {
    state,
    apiRequest,
    setSearch,
    setPage,
    applyAdvancedFilters,
    clearFilters,
    clearAdvancedFilters,
    activeFilterCount,
    hasActiveFilters,
  } = useServiceDiscoveryFilters();

  const [filtersOpen, setFiltersOpen] = useState(activeFilterCount > 0);
  const [draft, setDraft] = useState<FilterDraft>({
    categoryIds: state.categoryIds,
    minPrice: state.minPrice,
    maxPrice: state.maxPrice,
  });

  useEffect(() => {
    setDraft({
      categoryIds: state.categoryIds,
      minPrice: state.minPrice,
      maxPrice: state.maxPrice,
    });
  }, [state.categoryIds, state.minPrice, state.maxPrice]);

  const { data, isLoading, isFetching, isError, error, refetch } = useListServicesQuery(apiRequest);

  const searchTerm = state.search.trim().toLowerCase();
  const visibleServices = useMemo(() => {
    const services = data?.data ?? [];
    if (!searchTerm) return services;
    return services.filter((service) => service.name.toLowerCase().includes(searchTerm));
  }, [data, searchTerm]);

  const friendlyError = isError ? toFriendlyError(error) : null;
  const showSkeleton = isLoading || isFetching;
  const draftFilterCount = countFilters(draft);
  const hasDraftSelection = draftFilterCount > 0;

  const resultSummary = (() => {
    if (showSkeleton || friendlyError || !data) return "";
    if (searchTerm) {
      return `${visibleServices.length} of ${data.data.length} services on this page match "${state.search}"`;
    }
    return `${data.pagination.total} service${data.pagination.total === 1 ? "" : "s"} found`;
  })();

  function toggleDraftCategory(categoryId: string) {
    setDraft((current) => ({
      ...current,
      categoryIds: current.categoryIds.includes(categoryId)
        ? current.categoryIds.filter((id) => id !== categoryId)
        : [...current.categoryIds, categoryId],
    }));
  }

  function handleClearAdvancedFilters() {
    setDraft({ categoryIds: [], minPrice: "", maxPrice: "" });
    clearAdvancedFilters();
  }

  function handleApplyFilters() {
    applyAdvancedFilters(draft);
    setFiltersOpen(false);
  }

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

      <section aria-label="Search and filter services" className="mb-8 flex flex-col gap-3">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <SearchInput value={state.search} onChange={setSearch} />
          </div>
          <Button
            type="button"
            variant={filtersOpen || activeFilterCount > 0 ? "primary" : "secondary"}
            size="md"
            aria-expanded={filtersOpen}
            aria-controls="discovery-filters-panel"
            onClick={() => setFiltersOpen((open) => !open)}
            className="shrink-0"
          >
            <HiOutlineAdjustmentsHorizontal className="size-4" aria-hidden="true" />
            Filters
            {activeFilterCount > 0 && (
              <span
                className={cn(
                  "inline-flex min-w-5 items-center justify-center rounded-full px-1.5 text-xs font-semibold",
                  "bg-accent-contrast/20 text-accent-contrast",
                )}
              >
                {activeFilterCount}
              </span>
            )}
          </Button>
        </div>

        {filtersOpen && (
          <div
            id="discovery-filters-panel"
            className="flex flex-col gap-5 rounded-lg border border-border bg-surface p-5"
          >
            <div className="flex flex-col gap-3">
              <h2 className="text-sm font-semibold text-ink">Categories</h2>
              <CategoryFilter selected={draft.categoryIds} onToggle={toggleDraftCategory} />
            </div>
            <div className="border-t border-border pt-4">
              <h2 className="mb-3 text-sm font-semibold text-ink">Price</h2>
              <PriceRangeFilter
                min={draft.minPrice}
                max={draft.maxPrice}
                onChange={(minPrice, maxPrice) => setDraft((current) => ({ ...current, minPrice, maxPrice }))}
              />
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border pt-4">
              {(hasDraftSelection || activeFilterCount > 0) && (
                <Button variant="ghost" size="sm" onClick={handleClearAdvancedFilters}>
                  <HiOutlineXMark className="size-4" aria-hidden="true" />
                  Clear
                </Button>
              )}
              <Button size="sm" onClick={handleApplyFilters} disabled={!hasDraftSelection && activeFilterCount === 0}>
                Apply filters
                {draftFilterCount > 0 ? ` (${draftFilterCount})` : ""}
              </Button>
            </div>
          </div>
        )}
      </section>

      <div className="mb-4" aria-live="polite">
        {showSkeleton ? (
          <Skeleton className="h-4 w-40" />
        ) : (
          <p className="text-sm text-ink-soft">{resultSummary}</p>
        )}
      </div>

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
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onPageChange={(page) => {
                setPage(page);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            />
          )}
        </>
      )}
    </div>
  );
}
