import type { Metadata } from "next";
import { Suspense } from "react";
import { FindMyHome } from "@/components/find-home/flow";
import { rent } from "@/lib/site";

export const metadata: Metadata = {
  // Wording from House of ALT's SEO plan (Dec 2026).
  title: { absolute: "Find a PG Near Your Office in Bangalore | FF21" },
  description: `Tell us where you work and we will match you with the nearest FF21 coliving home. Furnished rooms with meals, WiFi and housekeeping from ${rent}/month.`,
  alternates: { canonical: "/find-my-home" },
};

// The flow reads its starting point from the URL (?step=, ?property=), so it
// renders behind Suspense; the shell below shows instantly.
export default function FindMyHomePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[600px] px-5 pt-28 md:px-0">
          <div className="h-1 rounded-full bg-line" />
          <h1 className="mt-10 text-[30px] font-bold leading-[36px] tracking-[-0.02em] text-ink md:text-[36px] md:leading-[42px]">Find my home</h1>
        </div>
      }
    >
      <FindMyHome />
    </Suspense>
  );
}
