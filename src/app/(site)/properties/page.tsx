import type { Metadata } from "next";
import Link from "@/components/link";
import { HomesExplorer } from "@/components/homes-explorer";
import { Accent, Eyebrow, FaqSection, FindHomeBand, IncludedTags, WhoLivesHere } from "@/components/sections";
import { faqSchema, faqsFor } from "@/lib/faqs";
import { container, lead, listingTitle, pageTitle } from "@/components/ui";
import { breadcrumbs, homesList, ldScript } from "@/lib/schema";
import { properties } from "@/lib/properties";
import { rent } from "@/lib/site";
import { landingName, landingPages } from "@/lib/wix-content";

export const metadata: Metadata = {
  // Wording from House of ALT's SEO plan (Dec 2026).
  title: { absolute: "All FF21 Coliving & PG Homes in Bangalore | FF21" },
  description: `Compare all ${properties.length} FF21 coliving homes in Whitefield, Marathahalli, Koramangala, Sarjapur, HBR Layout and more. Rents from ${rent}/month with meals and WiFi.`,
  alternates: { canonical: "/properties" },
};

export default function PropertiesPage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={ldScript({ "@graph": [breadcrumbs([["FF21", "/"], ["Homes", "/properties"]]), homesList(), faqSchema(faqsFor("/properties"))] })} />
      <section className={`${container} pb-20 pt-10 md:pb-28 md:pt-14`}>
        <Eyebrow as="h1">FF21 Coliving Homes Across Bangalore</Eyebrow>
        <p className={`rise mt-5 ${pageTitle}`}>
          Find your <Accent>home</Accent> in Bangalore.
        </p>
        <p className={`rise-2 mt-5 max-w-2xl ${lead}`}>
          Every FF21 home comes furnished, and one rent covers it all. Filter by area or room type, or let us match you.
        </p>
        <div className="rise-3 mt-6">
          <IncludedTags tone="mist" />
        </div>
        <div className="mt-14">
          <HomesExplorer />
        </div>
      </section>
      <WhoLivesHere />
      {/* Every area page carried over from the old site, so people and
          search engines can reach them from here. */}
      <section aria-labelledby="areas-title" className={`${container} pb-20 md:pb-28`}>
        <h2 id="areas-title" className={listingTitle}>PGs and coliving by area</h2>
        <ul className="mt-6 columns-1 gap-x-10 text-[15px] leading-[30px] sm:columns-2 lg:columns-4">
          {[...landingPages]
            .sort((a, b) => landingName(a).localeCompare(landingName(b)))
            .map((l) => (
              <li key={l.path} className="break-inside-avoid">
                <Link href={l.path} className="text-ink-2 transition-colors hover:text-blue-ink">
                  {landingName(l)}
                </Link>
              </li>
            ))}
        </ul>
      </section>
      <FaqSection items={faqsFor("/properties")} />
      <FindHomeBand />
    </>
  );
}
