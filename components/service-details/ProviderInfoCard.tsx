"use client";

import { HiOutlineSparkles, HiOutlineUser } from "react-icons/hi2";
import { useGetProviderByIdQuery } from "@/lib/redux/api/providersApi";
import { Skeleton } from "@/components/ui/Skeleton";

function providerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]![0] ?? ""}${parts[parts.length - 1]![0] ?? ""}`.toUpperCase();
}

export function ProviderInfoCard({
  providerId,
  providerName,
}: {
  providerId: string;
  providerName: string;
}) {
  const { data, isLoading, isError } = useGetProviderByIdQuery(providerId);
  const categories = data?.serviceCategories ?? [];
  const showCategories = !isLoading && !isError && categories.length > 0;

  return (
    <section
      aria-labelledby="provider-heading"
      className="overflow-hidden rounded-lg border border-border/80 bg-gradient-to-br from-accent-soft/70 via-surface to-surface"
    >
      <div className="flex items-start gap-4 p-5">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-accent text-lg font-semibold tracking-wide text-accent-contrast shadow-sm shadow-accent/20"
          aria-hidden="true"
        >
          {providerInitials(providerName)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-accent">
            <HiOutlineUser className="size-3.5" aria-hidden="true" />
            <span id="provider-heading">Provider</span>
          </p>
          <h2 className="mt-1 truncate text-xl font-semibold leading-tight text-ink">
            {providerName}
          </h2>
          {data?.slug && (
            <p className="mt-0.5 truncate text-sm text-ink-faint">@{data.slug}</p>
          )}
        </div>
      </div>

      {(isLoading || showCategories) && (
        <div className="border-t border-border/70 bg-surface/60 px-5 py-4 backdrop-blur-sm">
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-ink-soft">
            <HiOutlineSparkles className="size-3.5 text-accent" aria-hidden="true" />
            Specialties
          </p>

          {isLoading && (
            <div className="flex flex-wrap gap-2">
              <Skeleton className="h-7 w-20 rounded-md" />
              <Skeleton className="h-7 w-28 rounded-md" />
              <Skeleton className="h-7 w-16 rounded-md" />
            </div>
          )}

          {showCategories && (
            <ul
              className="flex flex-wrap gap-2"
              aria-label="Other categories this provider offers"
            >
              {categories.map((category) => (
                <li key={category.id}>
                  <span className="inline-flex items-center rounded-md bg-accent-soft px-2.5 py-1 text-xs font-medium text-accent">
                    {category.name}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
