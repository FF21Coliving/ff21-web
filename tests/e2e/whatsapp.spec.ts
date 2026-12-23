import { expect, test } from "./fixtures";

// WhatsApp stays on screen on every page, clear of whatever else is fixed to
// the bottom (Madhvik, 23 Dec 2026).
const pages = ["/", "/properties", "/properties/wfd-whitefield", "/pg-in-kasavanahalli", "/blog", "/about", "/privacypolicy", "/find-my-home", "/thank-you", "/no-such-page", "/no/such/page"];

test("a round WhatsApp button is always on screen @smoke", async ({ page }) => {
  for (const path of pages) {
    await page.goto(path);
    for (const where of ["top", "bottom"] as const) {
      if (where === "bottom") await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const found = await page.getByRole("link", { name: "WhatsApp FF21", exact: true }).evaluateAll((links) =>
        links.some((a) => {
          const r = a.getBoundingClientRect();
          if (r.width < 40 || r.top < innerHeight / 2 || r.bottom > innerHeight || r.right > innerWidth) return false;
          // Nothing sits on top of it.
          return a.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2));
        }),
      );
      expect(found, `${path}, ${where} of the page`).toBe(true);
    }
  }
});

test("the form's WhatsApp button stays through its steps @smoke", async ({ page }) => {
  await page.route("**/api/lead/progress", (route) => route.fulfill({ json: { ok: true, lead: true } }));
  await page.goto("/find-my-home");
  const button = page.getByRole("link", { name: "WhatsApp FF21", exact: true }).filter({ visible: true });
  await expect(button).toHaveCount(1);
  await page.getByLabel("First name").fill("Test");
  await page.locator('input[name="phone"]').fill("9876543210");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByRole("button", { name: "Save & continue" }).click();
  for (const step of ["where", "movein"]) {
    await expect(page.locator(`#find-home-next-${step}`)).toBeInViewport({ ratio: 1 });
    await expect(button).toHaveCount(1);
    await expect(button).toBeInViewport({ ratio: 1 });
    await page.locator(`#find-home-skip-${step}`).click();
  }
});

test("the form's bottom bar fits small phones", async ({ page }) => {
  await page.route("**/api/lead/progress", (route) => route.fulfill({ json: { ok: true, lead: true } }));
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/find-my-home");
  await page.getByLabel("First name").fill("Test");
  await page.locator('input[name="phone"]').fill("9876543210");
  await page.getByLabel("Email").fill("test@example.com");
  await page.getByRole("button", { name: "Save & continue" }).click();
  for (const step of ["where", "movein"]) {
    await expect(page.locator(`#find-home-next-${step}`)).toBeInViewport({ ratio: 1 });
    await page.locator(`#find-home-skip-${step}`).click();
  }
});
