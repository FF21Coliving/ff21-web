import { readFileSync } from "node:fs";
import { expect, test } from "./fixtures";

// Search traffic depends on these: every old Wix URL and every URL Google
// sends visitors to must keep answering, and every sitemap URL must load.
// Plain requests (no browser), on one project only.

const legacy = readFileSync("tests/fixtures/legacy-urls.txt", "utf8")
  .split("\n")
  .map((l) => l.trim())
  .filter((l) => l && !l.startsWith("#"));

test.describe("URLs", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "once is enough"));

  test("every old URL still answers @smoke @after-deploy", async ({ request }) => {
    test.setTimeout(240_000);
    const broken: string[] = [];
    const queue = [...legacy];
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          const res = await request.get(path, { maxRedirects: 2 });
          if (res.status() !== 200) broken.push(`${res.status()} ${path}`);
        }
      }),
    );
    expect(broken, "old URLs that no longer load").toEqual([]);
  });

  test("every sitemap URL loads, and nothing in it redirects", async ({ request, baseURL }) => {
    test.setTimeout(240_000);
    const xml = await (await request.get("/sitemap.xml")).text();
    const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    expect(urls.length).toBeGreaterThan(300);
    const bad: string[] = [];
    const queue = [...urls];
    await Promise.all(
      Array.from({ length: 8 }, async () => {
        for (let path = queue.shift(); path; path = queue.shift()) {
          const res = await request.get(new URL(path, baseURL).toString(), { maxRedirects: 0 });
          if (res.status() !== 200) bad.push(`${res.status()} ${path}`);
        }
      }),
    );
    expect(bad, "sitemap URLs that don't answer 200").toEqual([]);
  });

  // House of ALT's SEO plan (Dec 2026): duplicate area pages go to the page
  // they copied, Wix's /post/ posts live under /blog/, and addresses with no
  // page yet go somewhere useful, for now (temporary redirects).
  test("duplicate, /post/ and missing pages redirect where the SEO plan says @smoke", async ({ request }) => {
    const cases: [string, string, number][] = [
      ["/pg-in-kundanhalli-bangalore", "/pg-in-kundanahalli", 308],
      ["/pgs-near-prestige-tech-park", "/pg-near-prestige-tech-park", 308],
      ["/post/quick-tips-to-find-your-perfect-pg-in-bangalore", "/blog/quick-tips-to-find-your-perfect-pg-in-bangalore", 308],
      ["/post/top-10-biryani-spots-in-bangalore-that-hit-every-time", "/blog/top-10-biryani-spots-in-bangalore-that-hit-every-time", 308],
      ["/contact", "/find-my-home", 307],
      ["/contact-us", "/find-my-home", 307],
      ["/faq", "/#faq", 307],
      ["/pricing", "/properties", 307],
    ];
    for (const [from, to, status] of cases) {
      const res = await request.get(from, { maxRedirects: 0 });
      expect(res.status(), from).toBe(status);
      expect(res.headers()["location"], from).toBe(to);
    }
    const moved = await request.get("/blog/quick-tips-to-find-your-perfect-pg-in-bangalore");
    expect(moved.status()).toBe(200);
    const sitemap = await (await request.get("/sitemap.xml")).text();
    for (const gone of ["/post/", "/pg-in-kundanhalli-bangalore<", "/pgs-near-prestige-tech-park<"]) expect(sitemap, gone).not.toContain(gone);
  });

  test("robots.txt matches where the site runs @smoke", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    if (process.env.EXPECT_INDEXABLE === "1") {
      expect(robots).toContain("Allow: /");
      expect(robots).toContain("Sitemap: https://www.ff21.in/sitemap.xml");
      // AI crawlers are named and allowed, each kept out of /api/ (Dec 2026).
      for (const bot of ["GPTBot", "PerplexityBot", "ClaudeBot", "Google-Extended"]) expect(robots, bot).toMatch(new RegExp(`User-Agent: ${bot}\nAllow: /\nDisallow: /api/`));
    } else {
      expect(robots).toContain("Disallow: /");
    }
  });

  // Only www.ff21.in is indexed: every *.vercel.app copy says noindex.
  test("only www.ff21.in is indexable; vercel.app copies say noindex @smoke", async ({ request, baseURL }) => {
    const robotsTag = async (url: string, host?: string) =>
      (await request.get(url, { headers: host ? { host } : {} })).headers()["x-robots-tag"] ?? "";
    if (!process.env.BASE_URL) {
      // Locally, ask as each address would.
      expect(await robotsTag("/", "ff21-web.vercel.app")).toContain("noindex");
      expect(await robotsTag("/", "www.ff21.in")).not.toContain("noindex");
      return;
    }
    expect(await robotsTag("https://ff21-web.vercel.app/")).toContain("noindex");
    if (!new URL(baseURL!).host.endsWith(".vercel.app")) expect(await robotsTag("/")).not.toContain("noindex");
  });
});
