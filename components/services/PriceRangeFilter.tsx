"use client";

export function PriceRangeFilter({
  min,
  max,
  onChange,
}: {
  min: string;
  max: string;
  onChange: (min: string, max: string) => void;
}) {
  return (
    <div className="flex items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Min price (₦)
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={min}
          onChange={(event) => onChange(event.target.value, max)}
          placeholder="0"
          className="h-10 w-28 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:border-accent"
        />
      </label>
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Max price (₦)
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={max}
          onChange={(event) => onChange(min, event.target.value)}
          placeholder="Any"
          className="h-10 w-28 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:border-accent"
        />
      </label>
    </div>
  );
}
