import faqData from "@/content/seo/faqs.json";
import { properties, rentAt, roomRent } from "./properties";
import { rent, site } from "./site";

export type FaqItem = { q: string; a: string };

// Each page's FAQs from House of ALT's FAQ handover (Dec 2026). Rents are
// written {rent:KDH} (that home's starting rent) or {rent} (FF21's lowest),
// and the number of homes {count}, so the answers follow the price sheet.
// Changed from the handover: FF21 WFD's answers say meals every day, as WFD
// serves weekends too, and /pg-in-varthur names FF21 KDH, the home that page
// lists first, where the handover named WFD. The homepage keeps its own FAQs,
// and /find-my-home, a form, has none.
const data = faqData as Record<string, FaqItem[]>;

// {rent:KDH} is that home's starting rent, {rent:KDH/Twin studio} that room's.
// An unknown home, or a room whose rent the site doesn't show, stops the build.
// {whatsapp} is the WhatsApp number in site.ts.
export const fillFacts = (s: string) =>
  s.replace(/\{rent:(\w+)(?:\/([^}]+))?\}/g, (all, code: string, roomName?: string) => {
    const home = properties.find((p) => p.code === code);
    const room = home?.rooms.find((r) => r.name === roomName);
    const amount = home && (roomName ? room && roomRent(room) : rentAt(home));
    if (!amount) throw new Error(`No rent to show for ${all}`);
    return amount;
  }).replaceAll("{whatsapp}", site.whatsappDisplay);

const fill = (s: string) =>
  fillFacts(s)
    .replaceAll("{rent}", rent)
    .replaceAll("{count}", String(properties.length));

export const faqsFor = (path: string): FaqItem[] => (data[path] ?? []).map((f) => ({ q: fill(f.q), a: fill(f.a) }));

// FAQPage structured data, word for word what the page shows.
export const faqSchema = (items: FaqItem[]) => ({
  "@type": "FAQPage",
  mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
});
