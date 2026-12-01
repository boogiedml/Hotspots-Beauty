import { HiOutlineCalendarDays, HiOutlineClock, HiOutlineSparkles, HiOutlineUser } from "react-icons/hi2";
import { formatDateLongFromDateKey, formatTimeRange, getTimeZoneLabel } from "@/lib/utils/datetime";
import { formatPrice } from "@/lib/utils/currency";

export function BookingSummary({
  serviceName,
  providerName,
  date,
  startsAt,
  endsAtDisplay,
  priceMinorUnits,
}: {
  serviceName: string;
  providerName: string;
  date: string;
  startsAt: string;
  endsAtDisplay: string;
  priceMinorUnits: number;
}) {
  const rows = [
    { icon: HiOutlineSparkles, label: "Service", value: serviceName },
    { icon: HiOutlineUser, label: "Provider", value: providerName },
    { icon: HiOutlineCalendarDays, label: "Date", value: formatDateLongFromDateKey(date) },
    {
      icon: HiOutlineClock,
      label: "Time",
      value: `${formatTimeRange(startsAt, endsAtDisplay)} (${getTimeZoneLabel(startsAt)})`,
    },
  ] as const;

  return (
    <div className="overflow-hidden rounded-xl bg-surface/90 shadow-sm shadow-accent/5 ring-1 ring-border/80">
      <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-accent-soft/80 to-transparent px-5 py-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-accent">Summary</p>
          <p className="mt-1 text-sm text-ink-soft">Everything looks ready to confirm.</p>
        </div>
        <p className="text-lg font-semibold text-ink">{formatPrice(priceMinorUnits)}</p>
      </div>
      <dl className="divide-y divide-border/70">
        {rows.map(({ icon: Icon, label, value }) => (
          <div key={label} className="flex items-start gap-3 px-5 py-3.5">
            <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-paper-soft text-accent">
              <Icon className="size-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-faint">{label}</dt>
              <dd className="mt-0.5 text-sm font-medium text-ink">{value}</dd>
            </div>
          </div>
        ))}
      </dl>
    </div>
  );
}
