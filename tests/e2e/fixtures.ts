import { test as base } from "@playwright/test";

export { expect } from "@playwright/test";

// Tests never reach the ad and analytics tags, so checks against the live
// site don't show up as visits in GA4, Google Ads or Meta. Their requests
// get an empty answer: aborting them would log "Failed to load resource"
// errors that look like the site's own.
const trackers = /googletagmanager\.com|snap\.licdn\.com|px\.ads\.linkedin\.com|px4\.ads\.linkedin\.com|google-analytics\.com|analytics\.google\.com|doubleclick\.net|googleadservices\.com|google\.[a-z.]+\/(ccm|pagead|rmkt)\/|facebook\.(com|net)|connect\.facebook/;

export const test = base.extend({
  page: async ({ page }, provide) => {
    await page.route(trackers, (route) => route.fulfill({ status: 204, body: "" }));
    await provide(page);
  },
});
