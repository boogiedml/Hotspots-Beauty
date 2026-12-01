import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceDiscovery } from "@/components/services/ServiceDiscovery";
import { ServiceGrid } from "@/components/services/ServiceGrid";

function DiscoveryFallback() {
  return (
    <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 lg:px-8">
      <div className="mb-10 h-28 w-full max-w-2xl animate-pulse rounded-md bg-paper-soft" aria-hidden="true" />
      <ServiceGrid services={[]} isLoading />
    </div>
  );
}

export default function HomePage() {
  return (
    <>
      <Header />
      <main id="main-content">
        <Suspense fallback={<DiscoveryFallback />}>
          <ServiceDiscovery />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
