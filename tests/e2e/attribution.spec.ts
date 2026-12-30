import { expect, test } from "./fixtures";
import { channelOf } from "../../src/lib/channel";
import { cameFromOf, inferSource, leadChannel, leadSourceFor, utmOf, type Attribution } from "../../src/lib/lead";

// Which source a website lead gets in Zoho (28 Oct 2026): a tracked ad click
// decides it; otherwise the visitor's answer; otherwise "Website".
test.describe("Lead attribution", () => {
  test.beforeEach(({}, info) => test.skip(info.project.name !== "desktop", "once is enough"));

  const google: Attribution = { first: { gclid: "abc", gad_campaignid: "23447782277", landing: "/?gclid=abc" } };
  const iphone: Attribution = { first: { gbraid: "xyz", gad_campaignid: "22420203810", landing: "/" } };
  const metaAd: Attribution = { first: { utm_source: "ig", utm_medium: "paid", utm_campaign: "120250318974920307", fbclid: "f1" } };
  const instagram: Attribution = { first: { referrer: "https://l.instagram.com/" } };
  const search: Attribution = { first: { referrer: "https://www.google.com/" } };

  test("an ad click decides the Lead Source, whatever the visitor answered", () => {
    expect(leadSourceFor(google, "Reference", "Website")).toBe("Google");
    expect(leadSourceFor(iphone, "Walk Ins", "Website")).toBe("Google");
    expect(leadSourceFor(metaAd, "Google", "Website")).toBe("Meta Ads");
    expect(leadSourceFor(instagram, undefined, "Website")).toBe("Social Media");
  });

  test("without an ad click, the visitor's answer, else Website", () => {
    expect(leadSourceFor(search, "Reference", "Website")).toBe("Reference");
    expect(leadSourceFor(search, undefined, "Website")).toBe("Website");
    expect(leadSourceFor(undefined, undefined, "Website")).toBe("Website");
    // Updates have no fallback, so they never overwrite the source with "Website".
    expect(leadSourceFor(search, undefined)).toBeUndefined();
  });

  test("untagged Google ad clicks fill the campaign fields", () => {
    expect(utmOf(google)).toMatchObject({ source: "google", medium: "cpc", campaign: "23447782277", gclid: "abc" });
    expect(utmOf(iphone)).toMatchObject({ source: "google", medium: "cpc", campaign: "22420203810" });
    expect(cameFromOf(iphone)).toBe("Google Ads (campaign 22420203810)");
  });

  test("a later visit from Google search keeps the ad click that came first", () => {
    const back: Attribution = { first: google.first, last: { referrer: "https://www.google.com/", landing: "/find-my-home" } };
    expect(leadChannel(back)).toBe("Google Ads");
    expect(leadSourceFor(back, "Social Media", "Website")).toBe("Google");
  });

  test("the pre-filled answer agrees with the ad that brought them", () => {
    const back: Attribution = { first: metaAd.first, last: { referrer: "https://www.google.com/" } };
    expect(inferSource(back)).toBe("Social Media");
    expect(inferSource(iphone)).toBe("Google");
  });

  test("Meta ad links count as Meta Ads when the medium is the campaign's name", () => {
    // How FF21's Meta ads were tagged in Dec 2026: the medium holds the campaign
    // name and Meta's numeric ids sit in the campaign, content or term.
    expect(channelOf({ source: "meta", medium: "HOA | Retargeting | Overall", click: "fbclid", ids: ["120250999124380307", "Testimonial 2", "120250999124300307"] })).toBe("Meta Ads");
    expect(channelOf({ source: "meta", medium: "HOA | Conversion | Z-Hub_23Aug", ids: ["Z-Hub | Open Targeting_26Nov", "120251000034720307"] })).toBe("Meta Ads");
    const retargeting = { first: { ts: 1, utm_source: "meta", utm_medium: "HOA | Retargeting | Overall", utm_campaign: "120250999124380307", utm_content: "Testimonial 2", fbclid: "x" } };
    expect(leadSourceFor(retargeting, undefined, "Website")).toBe("Meta Ads");
    // Not ads: Instagram's bio link, a short number, or a non-Meta source with a long id.
    expect(channelOf({ source: "ig", medium: "social", ids: [undefined, "link_in_bio"] })).toBe("Instagram");
    expect(channelOf({ source: "meta", medium: "post", ids: ["2026"] })).toBe("Tagged link");
    expect(channelOf({ source: "newsletter", medium: "email", ids: ["120250999124380307"] })).toBe("Email");
  });

  test("creators' links count as Influencers and reach Zoho as Social Media", () => {
    expect(channelOf({ source: "instagram", medium: "influencer", ids: ["priya"] })).toBe("Influencers");
    const viaCreator = { first: { ts: 1, utm_source: "instagram", utm_medium: "influencer", utm_campaign: "priya", referrer: "https://instagram.com/" } };
    expect(leadSourceFor(viaCreator, "Google", "Website")).toBe("Social Media");
  });

  test("only Meta's own sources count as Meta Ads", () => {
    expect(channelOf({ source: "digital", medium: "cpc" })).toBe("Other ads");
    expect(channelOf({ source: "ig", medium: "paid" })).toBe("Meta Ads");
    expect(channelOf({ source: "facebook_ads", medium: "cpc" })).toBe("Meta Ads");
  });
});
