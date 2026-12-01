"use client";

import { useListCategoriesQuery } from "@/lib/redux/api/categoriesApi";
import { Skeleton } from "@/components/ui/Skeleton";
import { cn } from "@/lib/utils/cn";

export function CategoryFilter({
  selected,
  onToggle,
}: {
  selected: string[];
  onToggle: (categoryId: string) => void;
}) {
  const { data, isLoading, isError, refetch } = useListCategoriesQuery({ pagination: { perPage: 50 } });

  if (isLoading) {
    return (
      <div className="flex flex-wrap gap-2" aria-label="Loading categories">
        {Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="h-9 w-24 rounded-full" />
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <button type="button" onClick={() => refetch()} className="text-sm font-medium text-accent underline">
        Couldn&apos;t load categories — tap to retry
      </button>
    );
  }

  const categories = data?.data ?? [];
  if (!categories.length) {
    return <p className="text-sm text-ink-soft">No categories are available right now.</p>;
  }

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
      {categories.map((category) => {
        const isActive = selected.includes(category.id);
        return (
          <button
            key={category.id}
            type="button"
            aria-pressed={isActive}
            onClick={() => onToggle(category.id)}
            className={cn(
              "rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
              isActive
                ? "border-accent bg-accent text-accent-contrast"
                : "border-border-strong bg-surface text-ink-soft hover:border-accent hover:text-ink",
            )}
          >
            {category.name}
          </button>
        );
      })}
    </div>
  );
}
