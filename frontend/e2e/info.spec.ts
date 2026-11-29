import { expect, test, type BrowserContext, type Page } from "@playwright/test";

/** Stands in for the outside map services so tests don't depend on them. */
async function stubMap(context: BrowserContext) {
  await context.route(/tiles\.openfreemap\.org|amazonaws\.com/, (route) => {
    const url = route.request().url();
    if (url.endsWith("/planet")) return route.fulfill({ json: { tilejson: "3.0.0", tiles: ["https://tiles.openfreemap.org/t/{z}/{x}/{y}.pbf"], minzoom: 0, maxzoom: 14 } });
    if (url.includes("/fonts/")) return route.fulfill({ status: 200, body: "" });
    return route.fulfill({ status: 404 });
  });
}
async function open(page: Page) {
  await page.goto("./");
  await expect(page.locator(".panel")).toBeVisible();
}

test.beforeEach(({ context }) => stubMap(context));

test("the info bubble is always there, starts with a hint, and keeps the last place", async ({ page }) => {
  await open(page);
  await expect(page.locator(".card")).toContainText("Choose a place");
  await page.locator(".chip", { hasText: "Haran" }).click();
  await expect(page.locator(".card h2")).toHaveText("Haran");
  await page.mouse.move(1270, 790);
  await page.getByRole("button", { name: /^Genesis 13,/ }).click();
  await page.mouse.move(1270, 790);
  await expect(page.locator(".card h2")).toHaveText("Haran");
  await expect(page.getByRole("button", { name: "Close" })).toHaveCount(0);
  await page.reload();
  await expect(page.locator(".card h2")).toHaveText("Haran");
});

test("the caret folds it into a bubble that reopens, and stays folded when a new place is picked", async ({ page }) => {
  await open(page);
  await page.locator(".chip", { hasText: "Haran" }).click();
  await page.getByRole("button", { name: "Collapse details" }).click();
  await expect(page.locator(".card")).toHaveCount(0);
  await expect(page.locator(".info-bubble")).toContainText("Haran");
  await page.reload();
  await page.locator(".chip", { hasText: "Egypt" }).click();
  await expect(page.locator(".info-bubble")).toContainText("Egypt");
  await page.locator(".info-bubble").click();
  await expect(page.locator(".card h2")).toHaveText("Egypt");
});

test("fits above the panel on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page);
  await page.locator(".chip", { hasText: "Haran" }).click();
  const card = (await page.locator(".card").boundingBox())!;
  const panel = (await page.locator(".panel").boundingBox())!;
  expect(card.y + card.height).toBeLessThanOrEqual(panel.y);
});
