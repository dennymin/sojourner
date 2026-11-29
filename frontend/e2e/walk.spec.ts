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
const walker = (page: Page, journey: string) => page.locator(`.walker[data-journey="${journey}"]`);
const spot = (page: Page) => walker(page, "j-abraham").evaluate((e) => e.style.transform);

test.beforeEach(({ context }) => stubMap(context));

test("a traveller stands on each journey being shown, and leaves with it", async ({ page }) => {
  await open(page);
  await expect(walker(page, "j-abraham")).toBeVisible();
  await expect(page.locator(".walker")).toHaveCount(1);
  await page.getByRole("button", { name: /^Genesis 12,/ }).click();
  await expect(page.locator(".walker")).toHaveCount(3);
  await page.locator(".books nav").getByRole("button", { name: "Genesis", exact: true }).click();
  await expect(page.locator(".walker")).toHaveCount(0);
  await expect(page.locator(".walk-control")).toBeHidden();
});

test("he waits for the button on devices set to reduce motion", async ({ page }) => {
  await open(page);
  const start = await spot(page);
  await page.waitForTimeout(1300);
  expect(await spot(page)).toBe(start);
  await page.getByRole("button", { name: "Walk the journey" }).click();
  await expect.poll(() => spot(page)).not.toBe(start);
});

test.describe("with motion allowed", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  test("he walks by himself until paused, without moving the map", async ({ page }) => {
    await open(page);
    const start = await spot(page);
    await expect.poll(() => spot(page)).not.toBe(start);
    await page.getByRole("button", { name: "Pause the journey" }).click();
    const stopped = await spot(page);
    await page.waitForTimeout(1300);
    expect(await spot(page)).toBe(stopped);
    await page.getByRole("switch", { name: "Dark mode" }).click();
    await expect(walker(page, "j-abraham")).toBeVisible();
    expect(await spot(page)).toBe(stopped);
  });
});
