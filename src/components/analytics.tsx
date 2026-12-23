import Script from "next/script";

// Tags are switched by NEXT_PUBLIC_TAG_MODE:
//   off    – nothing loads (local development, previews)
//   gtm    – only the GTM container loads; it fires GA4, Ads and Meta
//   direct – GA4, Google Ads, Meta, OpenAI and LinkedIn load without GTM
// Never load both, or every visit is counted twice.
const mode = process.env.NEXT_PUBLIC_TAG_MODE ?? "off";
const gtmId = process.env.NEXT_PUBLIC_GTM_ID;
const ga4Id = process.env.NEXT_PUBLIC_GA4_ID;
const adsId = process.env.NEXT_PUBLIC_GADS_ID;
const metaPixelId = process.env.NEXT_PUBLIC_META_PIXEL_ID;
// ChatGPT Ads (OpenAI) pixel, added 19 Dec 2026. Pixel ids are public.
const openaiPixelId = process.env.NEXT_PUBLIC_OPENAI_PIXEL_ID ?? "7GtxVK69byUn31WtVsNAMd";

// LinkedIn Insight Tag, added 23 Dec 2026. Partner ids are public too.
const linkedinPartnerId = process.env.NEXT_PUBLIC_LINKEDIN_PARTNER_ID ?? "10664452";

// OpenAI's own snippet, at the top of <head> on every page as OpenAI asks. It
// only queues calls and adds its script async, so it doesn't slow the page.
// Like the Meta Pixel, it loads only in "direct" mode (the live site).
export function OpenAIPixel() {
  if (mode !== "direct" || !openaiPixelId) return null;
  return (
    <script
      id="openai-pixel"
      dangerouslySetInnerHTML={{
        __html: `!function(w,d,s,u){if(w.oaiq)return;var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;var j=d.createElement(s);j.async=1;j.src=u;var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);}(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");oaiq("init",{pixelId:"${openaiPixelId}"});`,
      }}
    />
  );
}

export function Analytics() {
  if (mode === "gtm" && gtmId) {
    return (
      <Script id="gtm" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtmId}');`}
      </Script>
    );
  }

  if (mode !== "direct") return null;
  const gtagId = ga4Id ?? adsId;
  return (
    <>
      {gtagId && (
        <>
          {/* Google's own snippet: an async script fetched at low priority, so
              it never competes with the page's main photo. (next/script adds
              a high-priority preload for it, which cost phones about a second.)
              The queue below works before the script arrives. */}
          <script async src={`https://www.googletagmanager.com/gtag/js?id=${gtagId}`} />
          <script
            dangerouslySetInnerHTML={{
              __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());${ga4Id ? `gtag('config','${ga4Id}');` : ""}${adsId ? `gtag('config','${adsId}');` : ""}`,
            }}
          />
        </>
      )}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${metaPixelId}');fbq('track','PageView');`}
        </Script>
      )}
      {linkedinPartnerId && (
        <>
          {/* LinkedIn's own snippet, at the end of <body> as LinkedIn asks. */}
          <Script id="linkedin-insight" strategy="afterInteractive">
            {`window._linkedin_partner_id="${linkedinPartnerId}";window._linkedin_data_partner_ids=window._linkedin_data_partner_ids||[];window._linkedin_data_partner_ids.push(window._linkedin_partner_id);(function(l){if(!l){window.lintrk=function(a,b){window.lintrk.q.push([a,b])};window.lintrk.q=[]}var s=document.getElementsByTagName("script")[0];var b=document.createElement("script");b.type="text/javascript";b.async=true;b.src="https://snap.licdn.com/li.lms-analytics/insight.min.js";s.parentNode.insertBefore(b,s);})(window.lintrk);`}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element -- a 1x1 tracking pixel */}
            <img height="1" width="1" style={{ display: "none" }} alt="" src={`https://px.ads.linkedin.com/collect/?pid=${linkedinPartnerId}&fmt=gif`} />
          </noscript>
        </>
      )}
    </>
  );
}
