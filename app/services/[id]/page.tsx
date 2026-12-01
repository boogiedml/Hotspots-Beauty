import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { ServiceDetailView } from "@/components/service-details/ServiceDetailView";
import { Skeleton } from "@/components/ui/Skeleton";

function DetailFallback() {
  return (
    <div className="mx-auto grid max-w-5xl grid-cols-1 gap-10 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:px-8">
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

export default async function ServiceDetailPage({ params }: PageProps<"/services/[id]">) {
  const { id } = await params;

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<DetailFallback />}>
          <ServiceDetailView serviceId={id} />
        </Suspense>
      </main>
      <Footer />
    </main>
  );
}
