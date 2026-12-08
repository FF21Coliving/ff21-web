import { included } from "@/components/icons";
import { faqs } from "@/lib/content";
import { properties, rentAt, roomRent, shownRooms } from "@/lib/properties";
import { rent, site } from "@/lib/site";
import { landingName, landingPages } from "@/lib/wix-content";

// /llms.txt: a plain summary of FF21 for AI assistants (llmstxt.org), built
// from the same data as the pages, so it never says something they don't.

// Area pages far from every FF21 home (House of ALT's SEO plan, Dec 2026):
// left out here until FF21 decides whether to keep, redirect or rewrite them.
const farFromHomes = new Set([
  "/pg-near-rr-nagar",
  "/coliving-pg-near-brigade-software-park-bangalore",
  "/pg-coliving-near-kalyani-tech-park-bangalore",
  "/pg-coliving-near-mind-comp-tech-park-bangalore",
]);


export function GET() {
  const lines = [
    `# ${site.name}`,
    "",
    `> FF21 runs coliving homes for young working professionals and students in Bangalore, since ${site.founded}. One monthly rent covers a furnished room, breakfast and dinner on weekdays, WiFi, housekeeping, laundry and utilities, with taxes included. ${site.residents.toLocaleString("en-IN")} FFers (residents) have lived at FF21 so far.`,
    "",
    `- Homes: ${properties.length}, across Whitefield, Marathahalli, Mahadevapura, Kundanahalli, Thubarahalli, Doddanekundi, HBR Layout, Koramangala and Sarjapur`,
    `- Rent starts from ${rent} a month per person`,
    `- Included in the rent: ${included.map((i) => (i.label === "WiFi" ? i.label : i.label.toLowerCase())).join(", ")}`,
    `- Meals: breakfast and dinner Monday to Friday at every home; FF21 WFD also serves weekend meals`,
    `- Open to all genders`,
    `- Call ${site.phoneDisplay} · WhatsApp ${site.whatsappDisplay} · ${site.email}`,
    `- Elsewhere: [Instagram](${site.instagram}) · [Facebook](${site.facebook}) · [LinkedIn](${site.linkedin}) · [YouTube](${site.youtube})`,
    "",
    "## Homes",
    "",
    ...properties.map((p) => `- [FF21 ${p.code}, ${p.area}](${site.url}/properties/${p.slug}): ${p.tagline}. Rooms: ${shownRooms(p).map((r) => `${r.name} from ${roomRent(r)}`).join(", ")}. From ${rentAt(p)} a month.`),
    "",
    "## Questions",
    "",
    ...faqs.map((f) => `- ${f.q} ${f.a}`),
    "",
    "## Pages",
    "",
    `- [All homes](${site.url}/properties): every home with photos, rooms and prices`,
    `- [Find my home](${site.url}/find-my-home): a short form that matches a visitor to a home and books a visit`,
    `- [About FF21](${site.url}/about)`,
    `- [Blog](${site.url}/blog): guides to living and working in Bangalore`,
    "",
    "## PG and coliving by area",
    "",
    ...landingPages
      .filter((l) => !farFromHomes.has(l.path))
      .sort((a, b) => landingName(a).localeCompare(landingName(b)))
      .map((l) => `- [${landingName(l)}](${site.url}${l.path})`),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
