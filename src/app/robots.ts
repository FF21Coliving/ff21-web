import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Search and AI crawlers named one by one, so it's plain that FF21 wants to
// be found and quoted by AI assistants (House of ALT's SEO plan, Dec 2026).
// A crawler named here reads only its own group, so each repeats the /api/ rule.
const named = ["Googlebot", "Bingbot", "Google-Extended", "GPTBot", "OAI-SearchBot", "ChatGPT-User", "PerplexityBot", "ClaudeBot", "Claude-SearchBot", "Applebot-Extended"];

// Previews and staging stay out of search results until launch.
export default function robots(): MetadataRoute.Robots {
  if (process.env.SITE_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/"] }, ...named.map((userAgent) => ({ userAgent, allow: "/", disallow: ["/api/"] }))],
    sitemap: `${site.url}/sitemap.xml`,
  };
}
