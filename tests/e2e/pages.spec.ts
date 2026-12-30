import { expect, test } from "./fixtures";
import { homes, keyPages, openClean } from "./helpers";
import { stories, storiesFor } from "../../src/lib/content";
import { photos } from "../../src/lib/photos";
import { getProperty, highestShownRent, properties, rentAt, rentShown, shownRooms } from "../../src/lib/properties";
import landing from "../../src/content/wix/landing.json";
import newAreas from "../../src/content/seo/new-area-pages.json";
import faqData from "../../src/content/seo/faqs.json";
import december from "../../src/content/blog/december-2026.json";
import { prices, site } from "../../src/lib/site";

// @smoke tests are read-only and also run against the live site after every
// production deploy and every morning (.github/workflows/production-check.yml).

for (const path of keyPages) {
  test(`${path} loads cleanly @smoke`, async ({ page }) => {
    await openClean(page, path);
    await expect(page.locator("h1")).toHaveCount(1);
    // Find my home is a focused page, without the site's header and footer.
    if (path === "/find-my-home") return;
    await expect(page.locator("header").first()).toBeVisible();
    await expect(page.locator("footer")).toContainText("Sherwood Longstay Pvt Ltd");
  });
}

test("pages fit a phone screen @smoke", async ({ page }, info) => {
  test.skip(info.project.name !== "phone");
  for (const path of ["/", "/properties/kdh-kundanahalli", "/coliving-pg-near-marathahalli", "/find-my-home"]) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, `${path} has no sideways scroll`).toBeLessThanOrEqual(1);
  }
});

// The opener used to be a collage that opened as you scrolled; visitors left
// before seeing what FF21 is. Now they land on the headline and the way to
// book (29 Nov 2026).
test("the homepage opens straight on the headline and Book now @smoke", async ({ page }) => {
  await page.goto("/");
  const hero = page.getByRole("region", { name: "Welcome to FF21" });
  await expect(hero.getByText("Your home in Bangalore.")).toBeInViewport();
  await expect(hero.getByRole("link", { name: "Book now" })).toBeInViewport();
  await expect(page.locator("h1")).toHaveText("Coliving & PGs in Bangalore");
  await expect(page.getByRole("button", { name: "Scroll down" })).toHaveCount(0);
});

test("homepage states the facts @smoke", async ({ page }) => {
  await page.goto("/");
  // textContent, not innerText: sections below the first screen aren't
  // rendered until they're near (content-visibility), but they're there.
  const text = (await page.locator("body").textContent()) ?? "";
  // Rent is "from ₹14,000", never a range or a top price (11 Nov 2026).
  expect(text).toContain("Rent starts from ₹14,000 a month");
  expect(text).not.toMatch(/₹12|12K|14K|₹14,000 to/);
  expect(text).toContain("12,559");
  expect(text).not.toMatch(/11,?200/);
  expect(text).not.toMatch(/meals every day/i);
  await expect(page.locator("#faq details")).toHaveCount(12);
});

test("resident videos: every file is there, and a home's own come first @smoke", async ({ page, request }) => {
  await page.goto("/");
  const ids = await page.locator("section[aria-labelledby=reviews-title] figure video source").evaluateAll((els) =>
    els.map((e) => /story-(.+)\.mp4$/.exec(e.getAttribute("src") ?? "")?.[1]),
  );
  expect(ids).toHaveLength(8);
  // Every video shows somewhere: on the homepage or on a home's page.
  const shown = new Set([...storiesFor(), ...properties.flatMap((p) => storiesFor(p.code, 4))].map((s) => s.id));
  expect(stories.filter((s) => !shown.has(s.id)).map((s) => s.id)).toEqual([]);
  for (const id of ids) {
    for (const ext of ["mp4", "webp", "vtt"]) {
      const res = await request.head(`/videos/story-${id}.${ext}`);
      expect(res.status(), `story-${id}.${ext}`).toBe(200);
    }
  }
  await page.goto("/properties/sjr-sarjapur");
  const first = page.locator("section[aria-labelledby=reviews] figure:has(video)").first();
  await expect(first.locator("source")).toHaveAttribute("src", `/videos/story-${storiesFor("SJR", 4)[0].id}.mp4`);
  await expect(page.locator("section[aria-labelledby=reviews] figure:has(video)")).toHaveCount(4);
});

// Wix's image service resizes on request, often 0.5–2 s a photo, so the
// homepage, every home and Find my home use only the site's own photos.
test("key pages load no photos from Wix @smoke", async ({ page }) => {
  test.setTimeout(90_000);
  for (const path of ["/", ...homes.map((h) => `/properties/${h}`), "/find-my-home"]) {
    await page.goto(path);
    const wix = await page.locator("img").evaluateAll((els) =>
      els.map((e) => `${e.getAttribute("src") ?? ""} ${e.getAttribute("srcset") ?? ""}`).filter((s) => s.includes("wixstatic.com")),
    );
    expect(wix, `${path} photos from Wix`).toEqual([]);
  }
});

// The same, for photos a page shows only later (Find my home's later steps).
test("every listed photo is one of the site's own", () => {
  const all = [...Object.values(photos), ...properties.flatMap((p) => [p.hero, ...(p.tourCover ? [p.tourCover] : []), ...p.gallery])];
  expect(all.filter((ph) => !ph.id.startsWith("/photos/")).map((ph) => ph.id)).toEqual([]);
});

// FF21 isn't a "student PG"; Wix's old /bangalore-student-pg keeps its URL only.
test("no page is called a student PG @smoke", async ({ page }) => {
  for (const path of ["/bangalore-student-pg", "/properties"]) {
    await page.goto(path);
    expect(await page.locator("h1, a").allTextContents(), path).not.toContainEqual(expect.stringMatching(/student pg/i));
    expect((await page.locator('meta[name="description"]').getAttribute("content")) ?? "", path).not.toMatch(/student pg/i);
  }
});

test("every home shows a price and its meals @smoke", async ({ page }) => {
  await page.goto("/properties/wfd-whitefield");
  await expect(page.locator("p", { hasText: "Meals at FF21 WFD:" })).toContainText("weekends included");
  await page.goto("/properties/kdh-kundanahalli");
  await expect(page.locator("p", { hasText: "Meals at FF21 KDH:" })).toContainText("Monday to Friday");
  await expect(page.locator("body")).not.toContainText("₹12,000");
});

// Each home's starting rent: its cheapest room on FF21's price chart (19 Nov 2026).
const sheet: Record<string, string> = { WFD: "₹17,000", PODS: "₹14,000", KDH: "₹15,750", HBR: "₹15,750", BGM: "₹15,750", PMC: "₹16,450", LIT: "₹17,000", KORA: "₹17,300", SJR: "₹17,800" };

test("every home's page shows its own starting rent @smoke", async ({ page }) => {
  expect(Object.keys(sheet).sort()).toEqual(properties.map((p) => p.code).sort());
  for (const p of properties) {
    await page.goto(`/properties/${p.slug}`);
    await expect(page.getByText(`From ${sheet[p.code]} a month, per person`), p.code).toBeVisible();
    expect(await page.locator('meta[name="description"]').getAttribute("content"), p.code).toContain(`from ${sheet[p.code]}/month`);
  }
});

test("home cards and the lowest rent agree with the price sheet", async ({ page }) => {
  expect(Math.min(...properties.map((p) => p.from))).toBe(prices.rentFrom);
  await page.goto("/properties");
  for (const p of properties) {
    await expect(page.locator(`a[href="/properties/${p.slug}"]`).filter({ hasText: "a month" }).first(), p.code).toContainText(`From ${sheet[p.code]} a month`);
  }
});

test("old Wix price cards read \"Starts from\" each home's own rent", async ({ page }) => {
  await page.goto("/properties-near-office-techparks");
  const text = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ");
  expect(text).toContain("Starts from");
  expect(text).not.toMatch(/at from|for from|from from|INR ?\d/);
  for (const [heading, price] of [["FF21 PODS", "₹14,000"], ["FF21 BGM", "₹15,750"], ["FF21 LIT", "₹17,000"], ["FF21 Kora", "₹17,300"], ["FF21 PMC", "₹16,450"], ["FF21 HBR", "₹15,750"]]) {
    expect(text, heading).toMatch(new RegExp(`${heading}.{0,200}?Starts from ?${price}`));
  }
  await page.goto("/pg-near-hoodi");
  const hoodi = (await page.locator("main").textContent()) ?? "";
  // FF21 PMC's room cards, each with its own price (₹29,900 is hidden for now).
  for (const price of ["₹16,450", "₹19,800"]) expect(hoodi, price).toContain(`Price: from ${price}`);
  expect(hoodi).not.toMatch(/INR ?\d|from from/);
  await page.goto("/pg-near-doddanekundi");
  const bgm = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ");
  expect(bgm).toContain("Studio Rooms start from ₹19,800 a month");
  expect(bgm).not.toContain("₹32,000");
  // LIT's 1 BHK was ₹45,200 on Wix; it's ₹40,000 now (20 Nov 2026).
  for (const path of ["/coliving-near-kadubeesanahalli", "/pg-in-kadubeesanahalli", "/pgs-near-prestige-tech-park"]) {
    await page.goto(path);
    const lit = ((await page.locator("main").textContent()) ?? "").replace(/\s+/g, " ");
    expect(lit, path).not.toContain("45,200");
    expect(lit, path).toContain(rentShown(40000) ? "₹40,000" : "₹17,000");
  }
});

// FF21 asked on 26 Nov 2026 to take every rent above ₹19,900 off the site for
// now (highestShownRent in src/lib/properties.ts). Blog posts are left out:
// they quote other PGs' rents, never FF21's.
const rentsOn = (text: string) => [...text.matchAll(/(?:₹|INR|Rs\.?)\s?(\d{1,3}(?:,\d{2,3})+)/g)].map((m) => Number(m[1].replace(/,/g, "")));
// Reads each page's HTML (its words, without scripts) rather than opening ~70
// pages in a browser, which ran past the test time limit in CI.
const wordsOf = (html: string) => html.replace(/<(script|style)\b[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
test("no rent above the highest shown one appears anywhere @smoke", async ({ request }) => {
  test.setTimeout(120_000);
  const paths = ["/", "/properties", "/find-my-home", ...properties.map((p) => `/properties/${p.slug}`), ...(landing as { path: string }[]).map((l) => l.path)];
  for (const path of paths) {
    const res = await request.get(path);
    expect(res.ok(), path).toBe(true);
    expect(rentsOn(wordsOf(await res.text())).filter((n) => n > highestShownRent), path).toEqual([]);
  }
  const llms = await (await request.get("/llms.txt")).text();
  expect(rentsOn(llms).filter((n) => n > highestShownRent), "/llms.txt").toEqual([]);
});

// Each room's own starting rent, where FF21 has given one (19 Nov 2026).
// FF21's price chart (Madhvik, 19 Nov 2026; SJR, PODS and LIT updated 20 Nov): each home's room types and
// their starting rents, cheapest first.
const roomSheet: Record<string, [string, string][]> = {
  KDH: [["Twin room", "₹15,750"], ["Twin studio", "₹19,800"], ["Single room", "₹28,900"], ["Single studio", "₹36,600"]],
  HBR: [["Twin room", "₹15,750"], ["Single room", "₹28,900"]],
  BGM: [["Twin room", "₹15,750"], ["Twin studio", "₹19,800"], ["Single room", "₹28,900"], ["Single studio", "₹36,600"]],
  PMC: [["Twin room", "₹16,450"], ["Pod", "₹17,350"], ["Twin studio", "₹19,800"], ["Single room", "₹29,900"], ["Single studio", "₹36,600"]],
  LIT: [["Twin room", "₹17,000"], ["Twin studio", "₹20,350"], ["Single room", "₹31,000"], ["Single studio", "₹37,150"], ["1 BHK", "₹40,000"]],
  PODS: [["Pod", "₹14,000"], ["Twin room", "₹17,300"], ["Single room", "₹34,700"]],
  KORA: [["Twin room", "₹17,300"], ["Twin studio", "₹20,500"], ["Single room", "₹27,300"], ["Single studio", "₹38,100"]],
  WFD: [["Twin room", "₹17,000"], ["Single room", "₹31,500"]],
  SJR: [["Twin studio", "₹17,800"], ["Single room with balcony", "₹30,000"], ["Single studio", "₹34,600"]],
};

test("every home lists the chart's room types, each with its own price @smoke", async ({ page }) => {
  expect(Object.keys(roomSheet).sort()).toEqual(properties.map((p) => p.code).sort());
  for (const p of properties) expect(p.from, `${p.code} starts at its cheapest room`).toBe(Math.min(...p.rooms.map((r) => r.from)));
  for (const [code, rooms] of Object.entries(roomSheet)) {
    const home = properties.find((p) => p.code === code)!;
    await page.goto(`/properties/${home.slug}`);
    const cards = page.locator("#rooms li");
    // Rooms above ₹19,900 are off the page for now, box and all (26 Nov 2026).
    const shown = rooms.filter(([, price]) => rentShown(Number(price.replace(/\D/g, ""))));
    await expect(cards, code).toHaveCount(shown.length);
    for (const [i, [name, price]] of shown.entries()) {
      await expect(cards.nth(i).locator("h3"), `${code} ${name}`).toHaveText(name);
      await expect(cards.nth(i), `${code} ${name}`).toContainText(`From ${price} a month`);
    }
    await expect(page.locator("#rooms"), code).not.toContainText("Ask for the price");
  }
});

// FF21 asked on 26 Nov 2026 for "(Room Maintenance Cost)" next to it everywhere.
test("the move-out charge reads as the room maintenance cost @smoke", async ({ page }) => {
  for (const path of ["/", "/properties/kdh-kundanahalli"]) {
    await page.goto(path);
    await expect(page.getByText("Move-out charge (Room Maintenance Cost)").first(), path).toBeVisible();
  }
  await page.goto("/");
  expect(await page.locator("body").textContent()).toContain("move-out charge (room maintenance cost) of ₹2,999 + GST");
});

test("the booking card shows the chosen room's price @desktop-only", async ({ page }) => {
  await page.goto("/properties/pmc-mahadevapura");
  const card = page.locator("aside");
  await expect(card).toContainText("From ₹16,450 a month");
  await card.getByRole("combobox").nth(1).selectOption("Twin studio");
  await expect(card).toContainText("From ₹19,800 a month");
  // Rooms above ₹19,900 aren't offered for now (26 Nov 2026).
  await expect(card.getByRole("combobox").nth(1).locator("option")).toHaveText(["Not sure yet", "Twin room", "Pod", "Twin studio"]);
});

test("FF21 ITP is gone, and its pages go to its neighbours @smoke", async ({ page }) => {
  await page.goto("/properties/itp-whitefield");
  await expect(page).toHaveURL(/\/properties\/wfd-whitefield$/);
  // Both Wix ITPL pages were ITP's own, and its old Google Maps listing links
  // to one: they go to FF21 WFD too (26 Nov 2026).
  for (const path of ["/coliving-pgs-near-itpl", "/pg-near-itpl-bangalore", "/coliving-pg-near-itpl"]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/properties\/wfd-whitefield$/);
  }
  const sitemap = await (await page.request.get("/sitemap.xml")).text();
  for (const path of ["/coliving-pgs-near-itpl<", "/pg-near-itpl-bangalore<"]) expect(sitemap, path).not.toContain(path);
  for (const path of ["/properties", "/luxury-pg-in-bangalore", "/whitefield-zhub"]) {
    await page.goto(path);
    expect((await page.locator("body").textContent()) ?? "", path).not.toMatch(/FF21[- ]ITP\b/);
  }
});

test("structured data parses on key pages @smoke", async ({ page }) => {
  for (const path of ["/", "/properties/kdh-kundanahalli", "/coliving-pg-near-marathahalli", "/blog/what-is-the-difference-between-pg-and-hostel"]) {
    await page.goto(path);
    const blocks = await page.locator('script[type="application/ld+json"]').allTextContents();
    expect(blocks.length, `${path} has structured data`).toBeGreaterThan(0);
    for (const b of blocks) expect(() => JSON.parse(b), `${path} JSON-LD`).not.toThrow();
  }
});

// Each home's structured data names its rooms at the rents the page shows,
// and its visiting hours; FF21 WFD's says meals every day, like its page
// (House of ALT's schema review, Dec 2026).
test("a home's structured data lists its rooms and rents, and says what its page says about meals", async ({ request }) => {
  const home = async (slug: string) => {
    const html = await (await request.get(`/properties/${slug}`)).text();
    const ld = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)![1]);
    return { html, lodging: ld["@graph"].find((n: { "@type": string }) => n["@type"] === "LodgingBusiness") };
  };
  const { lodging: kdh } = await home("kdh-kundanahalli");
  const rents = kdh.makesOffer.map((o: { name: string; priceSpecification: { price: number; priceCurrency: string } }) => [o.name, o.priceSpecification.price, o.priceSpecification.priceCurrency]);
  expect(rents).toEqual(shownRooms(getProperty("kdh-kundanahalli")!).map((r) => [r.name, r.from, "INR"]));
  expect(kdh.openingHoursSpecification).toMatchObject({ opens: "09:00", closes: "20:00" });
  expect(kdh.parentOrganization["@id"]).toBe("https://www.ff21.in/#organization");
  const { html, lodging: wfd } = await home("wfd-whitefield");
  expect(wfd.description).toContain("every day");
  expect(html).not.toContain("Breakfast and dinner on weekdays, in the rent.");
});

// House of ALT's titles, descriptions and H1s (Dec 2026) on every area page:
// filled in from the page's homes (no {home}/{rent} left), each rent one the
// page itself shows, no two pages alike, and still no "student PG".
test("area pages carry the SEO plan's titles, with rents from their own homes @smoke", async ({ request }) => {
  const titles = new Set<string>();
  const descriptions = new Set<string>();
  for (const { path } of [...landing, ...newAreas] as { path: string }[]) {
    const res = await request.get(path, { maxRedirects: 0 });
    if (res.status() !== 200) continue; // ITP pages and duplicates redirect
    const html = await res.text();
    const title = html.match(/<title>([^<]*)<\/title>/)![1].replace(/&amp;/g, "&");
    const description = html.match(/<meta name="description" content="([^"]*)"/)![1].replace(/&amp;/g, "&");
    const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => m[1].replace(/<[^>]+>/g, ""));
    expect(h1s, path).toHaveLength(1);
    for (const text of [title, description, h1s[0]]) expect(text, path).not.toMatch(/[{}]|student pg|\b1 FF21 home/i);
    expect(title.length, `${path} title "${title}"`).toBeLessThanOrEqual(65);
    const body = html.replace(/<head>[\s\S]*?<\/head>/, "");
    for (const price of `${title} ${description}`.match(/₹[\d,]+/g) ?? []) expect(body, `${path} ${price}`).toContain(price);
    expect(titles.has(title), `${path} title repeats`).toBe(false);
    expect(descriptions.has(description), `${path} description repeats`).toBe(false);
    titles.add(title);
    descriptions.add(description);
  }
  expect(titles.size).toBeGreaterThan(70);
});

// Keyword-led headings from the SEO plan, with the creative lines kept as
// the big text under them.
test("home and homepage headings name what each section is about", async ({ request }) => {
  const headings = async (path: string) =>
    [...(await (await request.get(path)).text()).matchAll(/<h([12])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => `h${m[1]} ${m[2].replace(/<[^>]+>/g, "").replace(/&#x27;|&apos;/g, "'").replace(/&amp;/g, "&").trim()}`);
  const home = await headings("/");
  for (const h of ["h1 Coliving & PGs in Bangalore", "h2 Why choose FF21 coliving", "h2 How to book in four steps", "h2 FF21 homes near where you work", "h2 Who lives at FF21", "h2 Virtual tours", "h2 Community, events and festivals", "h2 What residents say.", "h2 FAQs: rent, food, booking and moving out."]) expect(home, h).toContain(h);
  const wfd = await headings("/properties/wfd-whitefield");
  for (const h of ["h1 FF21 WFD: Coliving PG in Whitefield, Bangalore", "h2 Rooms and prices at FF21 WFD", "h2 What's included in your rent", "h2 Location: what is near FF21 WFD", "h2 Things to know before you book"]) expect(wfd, h).toContain(h);
  expect(await headings("/properties")).toContain("h1 FF21 Coliving Homes Across Bangalore");
  const page = await (await request.get("/properties/kdh-kundanahalli")).text();
  expect(page).toContain(`<title>FF21 KDH: Coliving PG in Kundanahalli, Bangalore | ${rentAt(getProperty("kdh-kundanahalli")!)}</title>`);
});

// House of ALT's FAQs (Dec 2026): on every page they were written for, shown
// in the HTML as an H2 with each question an H3, with one FAQPage block that
// says the same, word for word; rents filled in; WFD's meals every day.
test("pages show their FAQs, and their FAQ schema matches @smoke", async ({ request }) => {
  const unescape = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#x27;|&apos;/g, "'").replace(/&quot;/g, '"').trim();
  for (const path of Object.keys(faqData)) {
    const html = await (await request.get(path)).text();
    const shown = [...html.matchAll(/<h3 class="font-sans">([\s\S]*?)<\/h3>/g)].map((m) => unescape(m[1]));
    expect(html, path).toContain('id="faq-title"');
    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
    const faqPages = blocks.flatMap((b) => (b["@graph"] ?? [b]).filter((n: { "@type": string }) => n["@type"] === "FAQPage"));
    expect(faqPages, path).toHaveLength(1);
    const questions = faqPages[0].mainEntity.map((q: { name: string }) => q.name);
    expect(questions, path).toEqual(shown);
    const answers = faqPages[0].mainEntity.map((q: { acceptedAnswer: { text: string } }) => q.acceptedAnswer.text).join(" ");
    expect(answers, path).not.toMatch(/[{}]|50 metres|double occupancy/);
    for (const a of faqPages[0].mainEntity) expect(html, `${path}: ${a.name}`).toContain(a.acceptedAnswer.text.replace(/&/g, "&amp;").replace(/'/g, "&#x27;").replace(/"/g, "&quot;"));
  }
  const wfd = await (await request.get("/properties/wfd-whitefield")).text();
  expect(wfd.match(/<section id="faq"[\s\S]*?<\/section>/)![0]).not.toMatch(/weekday/i);
  expect(Object.keys(faqData).length).toBeGreaterThan(85);
});

// House of ALT's 16 new area pages (Dec 2026): the short answer and at-a-glance
// table are in the HTML, every rent is one its homes really have, nothing
// FF21's own facts contradict, and each is linked from its home's page.
test("new area pages load with their answer, table and true rents @smoke", async ({ request }) => {
  const linked = (await Promise.all(["kdh-kundanahalli", "sjr-sarjapur", "bgm-doddanekundi"].map(async (s) => (await request.get(`/properties/${s}`)).text()))).join("");
  const parks = await (await request.get("/properties-near-office-techparks")).text();
  const llms = await (await request.get("/llms.txt")).text();
  const rents = new Set([...properties.flatMap((p) => shownRooms(p).map((r) => r.from)), prices.bookingAmount, prices.moveOutCharge]);
  expect(newAreas).toHaveLength(16);
  for (const { path } of newAreas) {
    const res = await request.get(path, { maxRedirects: 0 });
    expect(res.status(), path).toBe(200);
    const html = await res.text();
    const main = html.match(/<main[\s\S]*<\/main>/)![0];
    expect(main.indexOf("managed coliving"), `${path} answer`).toBeGreaterThan(-1);
    expect(main, path).toMatch(/<caption>FF21 (KDH|SJR|BGM) at a glance<\/caption>/);
    expect(main, path).not.toMatch(/\{rent|\{whatsapp|sky deck|not located within Kasavanahalli/);
    for (const m of html.matchAll(/WhatsApp (\+91 [\d ]+\d)/g)) expect(m[1], `${path} WhatsApp number`).toBe(site.whatsappDisplay);
    for (const m of main.matchAll(/₹([\d,]+)/g)) expect(rents.has(Number(m[1].replace(/,/g, ""))), `${path} ${m[0]}`).toBe(true);
    expect(html, path).toContain(`"@id":"https://www.ff21.in${path}#webpage"`);
    for (const [where, text] of [["home page", linked], ["office parks page", parks], ["llms.txt", llms]]) expect(text, `${path} in ${where}`).toContain(path);
  }
  const old = await request.get("/pg-in-outer-ring-road-bangalore", { maxRedirects: 0 });
  expect(old.headers()["location"]).toBe("/pg-on-outer-ring-road-bangalore");
});

// Area pages carry residents' own words, their homes' residents first, and
// no made-up ratings (Dec 2026).
test("area pages show what residents say, from the page's own homes first", async ({ request }) => {
  const html = await (await request.get("/coliving-near-koramangala")).text();
  const section = html.match(/<section aria-labelledby="residents-title"[\s\S]*?<\/section>/)![0];
  expect(section).toContain("What our residents say");
  expect(section.indexOf("Muskan")).toBeGreaterThan(-1);
  expect(section.indexOf("Muskan")).toBeLessThan(section.indexOf("Nithees Balaji"));
  expect(html).not.toMatch(/AggregateRating|"@type":"Review"/);
});

// December 2026's posts load with their own photo, their FAQs and nothing the
// site couldn't stand behind.
test("December posts load with FF21's photos and their FAQs", async ({ request }) => {
  for (const post of december) {
    const res = await request.get(post.path);
    expect(res.status(), post.path).toBe(200);
    const html = await res.text();
    expect(html, post.path).toContain(`<title>${post.title.replace(/&/g, "&amp;")}</title>`);
    expect(html, post.path).toContain(post.image);
    expect(html, post.path).not.toMatch(/wixstatic|50 metres|double occupancy/);
  }
  const blog = await (await request.get("/blog")).text();
  for (const post of december) expect(blog, post.path).toContain(post.url);
});

test("search basics: title, description, canonical @smoke", async ({ page }) => {
  for (const path of keyPages) {
    await page.goto(path);
    await expect(page, `${path} title`).toHaveTitle(/\S/);
    expect(await page.locator('meta[name="description"]').getAttribute("content"), `${path} description`).toBeTruthy();
    expect(await page.locator('link[rel="canonical"]').getAttribute("href"), `${path} canonical`).toBeTruthy();
  }
});
