"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Header() {
  const pathname = usePathname();
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <Image
            src="https://hotspotsbeauty.com/assets/Logo-DfiaTd9Q.svg"
            alt="Hotspots Beauty"
            width={160}
            height={40}
            className="h-10 w-auto"
            priority
            unoptimized
          />
        </Link>
        {pathname !== "/" && (
          <nav aria-label="Primary">
            <Link
              href="/"
              className="rounded-sm px-2 py-1 text-sm font-medium text-ink-soft hover:text-ink"
            >
              Discover services
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
