import faqData from "@/content/seo/faqs.json";
import { properties, rentAt } from "./properties";
import { rent } from "./site";

export type FaqItem = { q: string; a: string };

// Each page's FAQs from House of ALT's FAQ handover (Dec 2026). Rents are
// written {rent:KDH} (that home's starting rent) or {rent} (FF21's lowest),
// and the number of homes {count}, so the answers follow the price sheet.
// Changed from the handover: FF21 WFD's answers say meals every day, as WFD
// serves weekends too, and /pg-in-varthur names FF21 KDH, the home that page
// lists first, where the handover named WFD. The homepage keeps its own FAQs,
// and /find-my-home, a form, has none.
const data = faqData as Record<string, FaqItem[]>;

const fill = (s: string) =>
  s
    .replace(/\{rent:(\w+)\}/g, (_, code: string) => {
      const home = properties.find((p) => p.code === code);
      if (!home) throw new Error(`FAQ names an unknown home: ${code}`);
      return rentAt(home);
    })
    .replaceAll("{rent}", rent)
    .replaceAll("{count}", String(properties.length));

export const faqsFor = (path: string): FaqItem[] => (data[path] ?? []).map((f) => ({ q: fill(f.q), a: fill(f.a) }));

// FAQPage structured data, word for word what the page shows.
export const faqSchema = (items: FaqItem[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
