"use client";

import { useEffect, useRef, useState } from "react";

const DEBOUNCE_MS = 450;

export function PriceRangeFilter({
  min,
  max,
  onChange,
}: {
  min: string;
  max: string;
  onChange: (min: string, max: string) => void;
}) {
  const [prevMin, setPrevMin] = useState(min);
  const [prevMax, setPrevMax] = useState(max);
  const [localMin, setLocalMin] = useState(min);
  const [localMax, setLocalMax] = useState(max);

  if (min !== prevMin || max !== prevMax) {
    setPrevMin(min);
    setPrevMax(max);
    setLocalMin(min);
    setLocalMax(max);
  }

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function schedule(nextMin: string, nextMax: string) {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => onChange(nextMin, nextMax), DEBOUNCE_MS);
  }

  return (
    <div className="flex items-end gap-3">
      <label className="flex flex-col gap-1 text-sm text-ink-soft">
        Min price (₦)
        <input
          type="number"
          inputMode="numeric"
          min={0}
          value={localMin}
          onChange={(event) => {
            setLocalMin(event.target.value);
            schedule(event.target.value, localMax);
          }}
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
          value={localMax}
          onChange={(event) => {
            setLocalMax(event.target.value);
            schedule(localMin, event.target.value);
          }}
          placeholder="Any"
          className="h-10 w-28 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink focus-visible:outline-none focus-visible:border-accent"
        />
      </label>
    </div>
  );
}
