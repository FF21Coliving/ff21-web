import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Next's list of bots that can't run JavaScript, which get a fresh,
  // uncached render, minus Chrome-Lighthouse: PageSpeed runs JavaScript and
  // should measure the same cached page people get, not a slower one.
  htmlLimitedBots:
    /[\w-]+-Google|Google-[\w-]+|Slurp|DuckDuckBot|baiduspider|yandex|sogou|bitlybot|tumblr|vkShare|quora link preview|redditbot|ia_archiver|Bingbot|BingPreview|applebot|facebookexternalhit|facebookcatalog|Twitterbot|LinkedInBot|Slackbot|Discordbot|WhatsApp|SkypeUriPreview|Yeti|googleweblight/i,
  images: {
    // Every photo is the site's own file in a few fixed widths (public/photos,
    // public/blog-photos); the loader picks one. See src/lib/wix-image-loader.ts.
    loader: "custom",
    loaderFile: "./src/lib/wix-image-loader.ts",
    qualities: [70, 80, 90],
    // Fewer widths than Next's default (8 + 7): our own photos come in 640,
    // 1080 and 1600 anyway, and every width is repeated in every <img> and in
    // the page data, which made the homepage's HTML about 60 KB heavier.
    deviceSizes: [640, 828, 1080, 1600, 2048],
    imageSizes: [96, 256, 384],
  },
  // Our own photos, videos and logos change only with a new file name, so
  // browsers keep them for 30 days instead of checking on every visit.
  // Every *.vercel.app address (previews, and the production copy at
  // ff21-web.vercel.app) stays out of search, so once SITE_ENV=production
  // only www.ff21.in is indexed.
  async headers() {
    const cache = [{ key: "Cache-Control", value: "public, max-age=2592000, stale-while-revalidate=86400" }];
    return [
      ...["/photos/:path*", "/blog-photos/:path*", "/videos/:path*", "/brand/:path*", "/maps/:path*"].map((source) => ({ source, headers: cache })),
      { source: "/:path*", has: [{ type: "host" as const, value: ".*\\.vercel\\.app" }], headers: [{ key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ];
  },
  async redirects() {
    return [
      // Browsers that ask for /favicon.ico without reading the page's icon
      // tags get the cached one in /brand.
      { source: "/favicon.ico", destination: "/brand/ff21-favicon-48.ico", permanent: true },
      // The old register page now opens Find my home (query string kept).
      { source: "/register", destination: "/find-my-home", permanent: false },
      // A creator's own link, like ff21.in/c/priya: Find my home tagged with
      // their name (counted as "Influencers"), their FF15 + name code filled in
      // (Madhvik, 21 Dec 2026).
      {
        source: "/c/:name([A-Za-z0-9]{2,24})",
        destination: "/find-my-home?utm_source=instagram&utm_medium=influencer&utm_campaign=:name&code=FF15:name",
        permanent: false,
      },
      // Addresses people and search engines try that the site has no page for
      // yet. Temporary, so the Contact, FAQ and Pricing pages in House of ALT's
      // SEO plan can take them over later.
      { source: "/contact", destination: "/find-my-home", permanent: false },
      { source: "/contact-us", destination: "/find-my-home", permanent: false },
      { source: "/faq", destination: "/#faq", permanent: false },
      { source: "/pricing", destination: "/properties", permanent: false },
      // Redirects the Wix site already had, and its thin duplicate pages
      // (checked against www.ff21.in on 17 Oct 2026).
      ...[
        ["/ff21kdh", "/properties/kdh-kundanahalli"],
        ["/ff21-kdh", "/properties/kdh-kundanahalli"],
        ["/copy-of-ff21-kdh-kundanhalli", "/properties/kdh-kundanahalli"],
        ["/ff21pmc", "/coliving-pg-near-mahadevapura"],
        ["/ff21lit", "/pg-in-kadubeesanahalli"],
        ["/ff21podsthubrahalli", "/coliving-pg-near-bellandur"],
        ["/coliving-pgs-near-doddenakundi", "/coliving-pgs-near-doddanekundi"],
        ["/coliving-near-rr-nagar", "/pg-near-rr-nagar"],
        ["/team-ff21", "/about"],
        ["/blog-1", "/blog"],
        ["/post/____a", "/blog"],
        // Wix's /post/ posts are served under /blog/ (Dec 2026); the one that
        // copied a /blog/ post goes to that post.
        ["/post/top-10-biryani-spots-in-bangalore-that-hit-every-time", "/blog/top-10-biryani-spots-in-bangalore-that-hit-every-time"],
        ["/post/:slug", "/blog/:slug"],
        // Duplicate area pages (House of ALT's SEO plan, Dec 2026): each goes
        // to the page it copied (duplicatePages in wix-content.ts).
        ["/pg-in-kundanhalli-bangalore", "/pg-in-kundanahalli"],
        ["/pgs-near-prestige-tech-park", "/pg-near-prestige-tech-park"],
        // House of ALT's document gives this new page both addresses.
        ["/pg-in-outer-ring-road-bangalore", "/pg-on-outer-ring-road-bangalore"],
        // In the old site's menu (not in its sitemap), and its blog feed.
        ["/best-coliving-spaces-bangalore", "/properties"],
        ["/blog-feed.xml", "/blog"],
        // Old pages and misspellings Search Console still shows (24 Oct
        // 2026), some with clicks, that aren't in Wix's sitemap.
        // Wix pages only Google Ads linked to (ads and sitelinks, read from
        // the Ads account on 1 Nov 2026): not in Wix's sitemap or Search
        // Console, so missed at launch, and Google disapproved the ads.
        ["/gallery", "/properties"],
        ["/foto-gallery", "/properties"],
        ["/fullscreen-page/:path*", "/properties"],
        ["/faqs", "/#faq"],
        ["/facilities", "/#inside"],
        ["/ffers-speak", "/#reviews"],
        ["/find-us", "/properties"],
        ["/phoenix-market-city", "/properties/pmc-mahadevapura"],
        ["/ff21pods15", "/properties/pods-marathahalli"],
        ["/sjr-sarjapur", "/properties/sjr-sarjapur"],
        ["/ff21-indiranagar-kora-koramangala", "/properties/kora-koramangala"],
        ["/ff21-btm-layout-area-kora-kora", "/properties/kora-koramangala"],
        ["/pg-in-indiranager-layout", "/pg-in-indiranagar"],
        ["/pg-in-madiwala-layout", "/pg-in-madiwala"],
        ["/coliving-pg-near-mahadevpura", "/coliving-pg-near-mahadevapura"],
        ["/coliving-pg-near-itpl", "/properties/wfd-whitefield"],
        ["/pg-near-hoodi-bangalore", "/pg-near-hoodi"],
        ["/near-marathahalli", "/pg-near-marathahalli"],
        ["/monthly-stay", "/monthly-stay-in-bangalore"],
        ["/monthly-stay-bangalore", "/monthly-stay-in-bangalore"],
        ["/luxury-pg-in-bangarkalore", "/luxury-pg-in-bangalore"],
        ["/things-to-do-in-indiranagar-bangalore", "/blog/things-to-do-in-indiranagar-bangalore"],
        ["/blog/best-go-karting-tracks-bangalore", "/blog/best-go-karting-tracks-in-bangalore"],
        ["/blog/instagrammable-spots-in-bangalore", "/blog/instagrammable-places-in-bangalore"],
        ["/blog/what-is-the-difference-between-hostel-and-pg", "/blog/what-is-the-difference-between-pg-and-hostel"],
        ["/blog/what-is-the-difference-between-pg-and-coliving-and-hostel", "/blog/what-is-the-difference-between-pg-and-hostel"],
        ["/blog/upcoming-top-concerts-in-india", "/blog/upcoming-top-concerts-in-india-2025"],
        ["/careers", "/about"],
        ["/blank", "/"],
        // Posts taken down on 24 Oct 2026 (see takenDown in wix-content.ts).
        ["/blog/pg-near-bagmane-tech-park-for-ladies-under-12000", "/coliving-pg-near-bagmane-tech-park"],
        ["/blog/pg-near-manyata-tech-park-under-12000-bangalore", "/coliving-pg-near-manyata-tech-park"],
        ["/blog/top-10-affordable-pgs-near-brookefield-bangalore", "/pg-near-brookefield"],
        // FF21 ITP closed (Madhvik, 5 Nov 2026): its home page goes to FF21 WFD,
        // the other Whitefield home, 50 m from ITPB. So do both Wix ITPL pages
        // (26 Nov 2026): they were ITP's own pages, with its rooms and prices,
        // and ITP's old Google Maps listing links to one of them.
        ["/properties/itp-whitefield", "/properties/wfd-whitefield"],
        ["/coliving-pgs-near-itpl", "/properties/wfd-whitefield"],
        ["/pg-near-itpl-bangalore", "/properties/wfd-whitefield"],
        // Wix's sitemaps, still listed in Search Console, point to ours.
        ["/dynamic-blog-sitemap.xml", "/sitemap.xml"],
        ["/blog-posts-sitemap.xml", "/sitemap.xml"],
        ["/blog-categories-sitemap.xml", "/sitemap.xml"],
        ["/pages-sitemap.xml", "/sitemap.xml"],
        ["/dynamic-blog_p_9fb3b4ab_3c51_48c8_863a_7de194fdf1dd_0_5000-sitemap.xml", "/sitemap.xml"],
      ].map(([source, destination]) => ({ source, destination, permanent: true })),
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
