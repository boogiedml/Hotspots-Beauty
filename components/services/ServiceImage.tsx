"use client";

import { useState } from "react";
import Image from "next/image";
import { FiImage } from "react-icons/fi";

export function ServiceImage({
  src,
  alt,
  sizes = "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw",
}: {
  src?: string;
  alt: string;
  sizes?: string;
}) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-paper-soft text-ink-faint">
        <FiImage className="text-3xl" aria-hidden="true" />
        <span className="text-xs">Image unavailable</span>
      </div>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      className="object-cover transition-transform duration-300 group-hover:scale-105"
      onError={() => setErrored(true)}
    />
  );
}
