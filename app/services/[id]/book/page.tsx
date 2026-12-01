import { Suspense } from "react";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { BookingWizard } from "@/components/booking/BookingWizard";
import { Skeleton } from "@/components/ui/Skeleton";

function BookingFallback() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
      <Skeleton className="h-8 w-1/2" />
      <Skeleton className="mt-4 h-72 w-full" />
    </div>
  );
}

export default async function BookServicePage({ params }: PageProps<"/services/[id]/book">) {
  const { id } = await params;

  return (
    <main className="min-h-screen flex flex-col">
      <Header />
      <main id="main-content" className="flex-1">
        <Suspense fallback={<BookingFallback />}>
          <BookingWizard serviceId={id} />
        </Suspense>
      </main>
      <Footer />
    </main>
  );
}
