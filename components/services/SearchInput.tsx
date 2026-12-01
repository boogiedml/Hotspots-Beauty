"use client";

import { useEffect, useRef, useState } from "react";
import { FiSearch } from "react-icons/fi";

const DEBOUNCE_MS = 300;

export function SearchInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [prevValue, setPrevValue] = useState(value);
  const [local, setLocal] = useState(value);
  if (value !== prevValue) {
    setPrevValue(value);
    setLocal(value);
  }

  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  return (
    <label className="relative flex w-full items-center sm:w-72">
      <span className="sr-only">Search services by name</span>
      <FiSearch className="pointer-events-none absolute left-3 text-ink-faint" aria-hidden="true" />
      <input
        type="search"
        value={local}
        onChange={(event) => {
          const next = event.target.value;
          setLocal(next);
          if (timeoutRef.current) clearTimeout(timeoutRef.current);
          timeoutRef.current = setTimeout(() => onChange(next), DEBOUNCE_MS);
        }}
        placeholder="Search services by name"
        className="h-11 w-full rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-faint focus-visible:outline-none focus-visible:border-accent"
      />
    </label>
  );
}
