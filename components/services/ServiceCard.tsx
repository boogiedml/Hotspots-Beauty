import Link from "next/link";
import { FiUser } from "react-icons/fi";
import { formatPrice } from "@/lib/utils/currency";
import type { ServiceListItem } from "@/lib/types/api";
import { ServiceImage } from "./ServiceImage";
import { FaServicestack } from "react-icons/fa";

export function ServiceCard({ service }: { service: ServiceListItem }) {
  return (
    <Link
      href={`/services/${service.id}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-surface transition-shadow duration-200 hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <div className="relative aspect-4/3 w-full overflow-hidden">
        <ServiceImage src={service.imageUrls[0]} alt={service.name} />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="font-brush text-xl leading-snug text-ink truncate">{service.name}</h3>
        <p className="flex items-center gap-1.5 text-sm text-ink-soft">
          <FaServicestack aria-hidden="true" />
          <span className="truncate">{service.provider.name}</span>
        </p>
        <div className="mt-auto flex items-center justify-between pt-3">
          <span className="text-lg font-semibold text-ink">{formatPrice(service.price)}</span>
          <span className="text-sm font-medium text-accent group-hover:underline">
            View &amp; book
          </span>
        </div>
      </div>
    </Link>
  );
}
