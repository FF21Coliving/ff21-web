import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "@/components/link";
import { notFound } from "next/navigation";
import { HomeCard } from "@/components/home-card";
import { Eyebrow, FaqSection, FindHomeBand, IncludedTags, ResidentWords } from "@/components/sections";
import { TrackedLink } from "@/components/tracked-link";
import { button, container, lead, pageTitle, sectionTitle } from "@/components/ui";
import { WhatsAppIcon } from "@/components/whatsapp-icon";
import { WixCopy } from "@/components/wix-copy";
import { ogImage, photos } from "@/lib/photos";
import { whatsappLink } from "@/lib/site";
import { breadcrumbs, homesList, ldScript, webPage } from "@/lib/schema";
import { faqSchema, faqsFor } from "@/lib/faqs";
import { getLanding, homesFor, landingName, landingPages, nearbyAreaPages, seoOf, withoutWixFaq, type Landing } from "@/lib/wix-content";

// The "PG near X" and "coliving in Y" pages from the Wix site, at the same
// URLs and with the same titles, descriptions and copy, so their search
// rankings carry over. Each now leads with the FF21 homes close by.

// These pages are all prerendered; looking the URL up before rendering lets
// unknown ones answer a real 404, which matters more here than instant
// client-side navigation.
export const instant = false;

export function generateStaticParams() {
  return landingPages.map((l) => ({ landing: l.path.slice(1) }));
}

export async function generateMetadata({ params }: PageProps<"/[landing]">): Promise<Metadata> {
  const { landing } = await params;
  const l = getLanding(landing);
  if (!l) return {};
  const seo = seoOf(l);
  return {
    title: { absolute: seo.title },
    description: seo.description ?? undefined,
    alternates: { canonical: l.url },
    // Wix gave every area page the same picture, on Wix's image service; the
    // site's own link-preview photo replaces it.
    openGraph: {
      title: seo.title,
      description: seo.description ?? undefined,
      url: l.url,
      images: [{ url: ogImage(photos.rooftopSunset), width: 1200, height: 630, alt: photos.rooftopSunset.alt }],
    },
  };
}

// Unknown URLs answer 404 straight away, before anything streams.
export default async function LandingPage({ params }: PageProps<"/[landing]">) {
  const l = getLanding((await params).landing);
  if (!l) notFound();
  return <LandingContent l={l} />;
}

function LandingContent({ l }: { l: Landing }) {
  const homes = homesFor(l.path).slice(0, 4);
  const nearby = nearbyAreaPages(l.path);
  const name = landingName(l);
  const faqs = faqsFor(l.path);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldScript({ "@graph": [breadcrumbs([["FF21", "/"], [name, l.url]]), homesList(homes, homes.length === 1 ? `The FF21 home close to ${name}` : `FF21 homes close to ${name}`), ...(l.answer ? [webPage(l.url, seoOf(l), homes[0])] : []), ...(faqs.length ? [faqSchema(faqs)] : [])] })}
      />
      <section className={`${container} pt-10 md:pt-14`}>
        <Eyebrow>FF21 Coliving · Bangalore</Eyebrow>
        <h1 className={`rise mt-5 max-w-4xl ${pageTitle}`}>{seoOf(l).h1 ?? name}</h1>
        {l.answer && <p className={`rise-2 mt-6 max-w-3xl ${lead}`}>{l.answer}</p>}
        <div className="rise-2 mt-7">
          <IncludedTags size="sm" />
        </div>
        <div className="rise-3 mt-8 flex flex-wrap gap-3">
          <Link href="/find-my-home" className={`${button.primary} group`}>
            Book now
            <ArrowRight aria-hidden className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5" />
          </Link>
          <TrackedLink event="whatsapp_click" params={{ placement: "landing_hero" }} href={whatsappLink(`Hi FF21! I'm looking for a place: ${name}.`)} className={button.secondary}>
            <WhatsAppIcon className="h-4 w-4" />
            Ask on WhatsApp
          </TrackedLink>
        </div>
      </section>

      <section aria-labelledby="homes-close" className={`${container} pt-14 md:pt-20`}>
        <h2 id="homes-close" className={`max-w-3xl ${sectionTitle}`}>
          {homes.length === 1 ? "The FF21 home close by" : "FF21 homes close by"}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-4">
          {homes.map((p, i) => (
            <HomeCard key={p.slug} property={p} eager={i < 2} priority={i === 0} sizes="(min-width: 1024px) 22vw, (min-width: 640px) 46vw, 92vw" />
          ))}
        </div>
      </section>

      {/* Below the homes, each block renders as it scrolls near (cv-children). */}
      <div className="cv-children">
        <article className={`${container} pb-20 pt-14 md:pb-28 md:pt-20`}>
          <WixCopy blocks={faqs.length ? withoutWixFaq(l.blocks) : l.blocks} className="max-w-3xl" />
        </article>

        <ResidentWords homes={homesFor(l.path).map((p) => p.code)} />

        <FaqSection items={faqs} />

        {nearby.length > 0 && (
          <nav aria-labelledby="nearby-areas" className={`${container} pb-20 md:pb-28`}>
            <h2 id="nearby-areas" className="font-display text-[22px] font-bold tracking-[-0.02em] text-ink md:text-[26px]">
              Nearby areas
            </h2>
            <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
              {nearby.map((n) => (
                <li key={n.path}>
                  <Link href={n.url} className="text-[15px] text-blue-ink transition-colors hover:text-ink">
                    {landingName(n)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}

        <FindHomeBand />
      </div>
    </>
  );
}
