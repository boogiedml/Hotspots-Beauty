"use client";

import { useState } from "react";
import { ServiceImage } from "@/components/services/ServiceImage";
import { cn } from "@/lib/utils/cn";

export function ServiceGallery({ images, name }: { images: string[]; name: string }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSrc = images[activeIndex];

  return (
    <div className="flex flex-col gap-3">
      <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg border border-border bg-paper-soft pointer-events-none">
        <ServiceImage src={activeSrc} alt={name} sizes="(min-width: 1024px) 50vw, 100vw" />
      </div>
      {images.length > 1 && (
        <div role="tablist" aria-label={`${name} photos`} className="flex gap-2 overflow-x-auto pb-1">
          {images.map((src, index) => (
            <button
              key={src + index}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show photo ${index + 1} of ${images.length}`}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative h-16 w-20 shrink-0 overflow-hidden rounded-md border-2 transition-colors",
                index === activeIndex ? "border-accent" : "border-transparent hover:border-border-strong",
              )}
            >
              <ServiceImage src={src} alt="" sizes="80px" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
