import type { Metadata } from "next";
import { HomesExplorer } from "@/components/homes-explorer";
import { HomeHero } from "@/components/home-hero";
import { StoryVideos } from "@/components/story-videos";
import { ValueProps } from "@/components/value-props";
import {
  Accent,
  AmenitiesBento,
  ArrowLink,
  Faq,
  FindHomeBand,
  IncludedBand,
  LifeSection,
  MovingIn,
  Numbers,
  PhotoMoment,
  ReviewsFeature,
  SectionHeader,
  ToursSection,
  VisitInvite,
  WhoLivesHere,
} from "@/components/sections";
import { container, sectionY } from "@/components/ui";
import { faqs } from "@/lib/content";
import { photos } from "@/lib/photos";
import { rent, site } from "@/lib/site";
import { homesList } from "@/lib/schema";
import { properties } from "@/lib/properties";

// The teal lounge (from FF21 ITP, closed 5 Nov 2026) opens the film: Madhvik's pick for the best first photo (28 Oct 2026).
const frames = [photos.loungeTeal, photos.rooftopSunset, photos.diningFamily, photos.rooftopDusk, photos.workspace];

// One JSON-LD object with a @graph, the form every structured-data reader expects.
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${site.url}/#organization`,
      name: site.name,
      alternateName: "FF21",
      legalName: site.owner,
      url: site.url,
      logo: `${site.url}/brand/ff21-logo.png`,
      email: site.email,
      telephone: site.phone,
      foundingDate: String(site.founded),
      description: `Coliving homes for young professionals and students in Bangalore since ${site.founded}: furnished rooms with meals, WiFi, housekeeping and laundry in one rent.`,
      sameAs: [site.instagram, site.facebook, site.linkedin, site.youtube],
      areaServed: { "@type": "City", name: "Bangalore" },
      contactPoint: [
        { "@type": "ContactPoint", telephone: site.phone, email: site.email, contactType: "sales", areaServed: "IN", availableLanguage: ["en", "hi", "kn"] },
        // WhatsApp, as its own number (schema.org has no "WhatsApp" option).
        { "@type": "ContactPoint", telephone: `+${site.whatsapp}`, contactType: "customer service", name: "WhatsApp", areaServed: "IN" },
      ],
      address: { "@type": "PostalAddress", streetAddress: "672, Ferns Paradise", addressLocality: "Bangalore", addressRegion: "Karnataka", postalCode: "560037", addressCountry: "IN" },
    },
    { "@type": "WebSite", "@id": `${site.url}/#website`, name: site.name, url: site.url, publisher: { "@id": `${site.url}/#organization` }, inLanguage: "en-IN" },
    homesList(),
    {
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ],
};


// Title and description name what FF21 is and where (House of ALT's audit,
// 23 Oct 2026); Wix's were brand-first and said "Forget PGs".
export const metadata: Metadata = {
  // Wording from House of ALT's SEO plan (Dec 2026).
  title: { absolute: "Coliving & PG in Bangalore with Meals & WiFi | FF21" },
  description: `Fully furnished coliving and PGs in Bangalore from ${rent}/month: meals, WiFi, housekeeping and zero-deposit option. ${properties.length} homes near tech parks. Book a visit.`,
  alternates: { canonical: "/" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      <HomeHero frames={frames} founded={site.founded} rent={rent} />

      {/* Below the opening, each block renders as it scrolls near (cv-children). */}
      <div className="cv-children">
        <ValueProps />

        <IncludedBand />

        <section id="how" aria-labelledby="how-title" className={`scroll-mt-24 ${sectionY}`}>
          <div className={container}>
            <SectionHeader
              id="how-title"
              eyebrow="How to book in four steps"
              labelHeading
              title={
                <>
                  Four steps, and you&apos;re <Accent>home</Accent>.
                </>
              }
              lead={`Visits ${site.visitHours}, in person or on video.`}
            />
            <div className="mt-12 md:mt-14">
              <MovingIn />
            </div>
          </div>
        </section>

        <section aria-labelledby="homes" className={`${container} ${sectionY}`}>
          <SectionHeader
            id="homes"
            eyebrow="FF21 homes near where you work"
            labelHeading
            title={
              <>
                A <Accent>home</Accent> near where you work.
              </>
            }
            lead="Every home comes furnished, with meals, WiFi, housekeeping and laundry in the rent. Pick an area, or let us match you."
            action={<ArrowLink href="/find-my-home">Find my home</ArrowLink>}
          />
          <div className="mt-10 md:mt-14">
            <HomesExplorer phoneRail eagerCount={0} />
          </div>
        </section>

        <WhoLivesHere />

        <FindHomeBand />

        <PhotoMoment
          photo={photos.rooftopNight}
          eyebrow="Life at FF21"
          title={
            <>
              Rooftops, festivals and <Accent tone="light">friends for life</Accent>.
            </>
          }
          body="Game rooms, lounges and rooftops to end the day on, with the people you live with."
        />

        <ToursSection />

        <LifeSection />

        <section id="inside" aria-labelledby="inside-title" className={`${container} scroll-mt-24 ${sectionY}`}>
          <SectionHeader
            id="inside-title"
            eyebrow="Inside every home"
            title={
              <>
                More than a room, and it&apos;s all in the <Accent>rent</Accent>.
              </>
            }
            lead="Home-like meals, game rooms, places to work and security around the clock. Prices include taxes and charges."
          />
          <div className="mt-12 md:mt-14">
            <AmenitiesBento />
          </div>
        </section>


        <section id="reviews" aria-labelledby="reviews-title" className={`bg-blue-50 scroll-mt-24 ${sectionY}`}>
          <div className={container}>
            <SectionHeader
              id="reviews-title"
              eyebrow="FFers on FF21"
              title={
                <>
                  What residents <Accent>say</Accent>.
                </>
              }
            />
            <Numbers className="mt-10 md:mt-12" />
            <div className="mt-5 md:mt-6">
              <StoryVideos />
            </div>
            <div className="mt-5">
              <ReviewsFeature />
            </div>
          </div>
        </section>

        <section id="faq" aria-labelledby="faq-title" className={`${container} scroll-mt-24 ${sectionY}`}>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <SectionHeader
                id="faq-title"
                eyebrow="Questions"
                title={
                  <>
                    FAQs: rent, food, booking and <Accent>moving out</Accent>.
                  </>
                }
                lead="In plain words. Anything else, ask us on WhatsApp."
              />
            </div>
            <Faq />
          </div>
        </section>

        <VisitInvite />
      </div>
    </>
  );
}
