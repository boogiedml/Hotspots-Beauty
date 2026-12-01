"use client";

import Link from "next/link";
import { FiArrowLeft, FiCalendar } from "react-icons/fi";
import { useGetServiceByIdQuery } from "@/lib/redux/api/servicesApi";
import { formatPrice } from "@/lib/utils/currency";
import { toFriendlyError } from "@/lib/utils/apiError";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Skeleton } from "@/components/ui/Skeleton";
import { ServiceGallery } from "./ServiceGallery";
import { ProviderInfoCard } from "./ProviderInfoCard";

export function ServiceDetailView({ serviceId }: { serviceId: string }) {
  const { data: service, isLoading, isError, error, refetch } = useGetServiceByIdQuery(serviceId);

  if (isLoading) {
    return (
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
        <Skeleton className="aspect-4/3 w-full" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-10 w-1/4" />
          <Skeleton className="h-28 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !service) {
    const friendly = toFriendlyError(error);
    if (friendly.kind === "notFound") {
      return (
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
          <EmptyState
            title="This service couldn't be found"
            description="It may have been removed or the link may be incorrect."
            action={
              <Link href="/">
                <Button variant="secondary" size="sm">
                  <FiArrowLeft aria-hidden="true" /> Back to all services
                </Button>
              </Link>
            }
          />
        </div>
      );
    }
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        <ErrorState message={friendly.message} onRetry={refetch} />
      </div>
    );
  }
  
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8 h-full">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink-soft hover:text-ink"
      >
        <FiArrowLeft aria-hidden="true" /> Back to all services
      </Link>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
        <ServiceGallery images={service.imageUrls} name={service.name} />

        <div className="flex flex-col gap-5">
          <div>
            <Badge tone="accent">{service.category.name}</Badge>
            <h1 className="mt-3 text-3xl leading-tight font-brush text-ink sm:text-4xl">{service.name}</h1>
          </div>

          <p className="text-3xl font-semibold text-ink">{formatPrice(service.price)}</p>

          <ProviderInfoCard providerId={service.provider.id} providerName={service.provider.name} />

          <Link href={`/services/${service.id}/book`} className="mt-2">
            <Button size="lg" className="w-full sm:w-auto">
              <FiCalendar aria-hidden="true" />
              Book this appointment
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
