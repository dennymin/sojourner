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

const book = (page: Page, name: string) => page.locator(".books nav").getByRole("checkbox", { name, exact: true });
const chapter = (page: Page, b: string, n: number) => page.getByRole("button", { name: new RegExp(`^${b} ${n},`) });
const bubble = (page: Page) => page.locator(".checklist-bubble");
const box = (page: Page) => page.locator(".checklist-box");

test.beforeEach(({ context }) => stubMap(context));

test("the map bubble lists what's selected and can unselect it", async ({ page }) => {
  await open(page);
  await chapter(page, "Genesis", 2).click();
  await book(page, "Exodus").check();
  await expect(bubble(page)).toContainText("3");
  await bubble(page).click();
  await box(page).getByRole("checkbox", { name: "Genesis 2", exact: true }).click();
  await expect(chapter(page, "Genesis", 2)).toHaveAttribute("aria-pressed", "false");
  await box(page).getByRole("checkbox", { name: /^Exodus/ }).click();
  await expect(book(page, "Exodus")).not.toBeChecked();
  await expect(bubble(page)).toContainText("1");
  await box(page).getByRole("button", { name: "Clear all" }).click();
  await expect(box(page)).toContainText("Nothing is selected.");
  await expect(book(page, "Genesis")).not.toBeChecked();
  await page.keyboard.press("Escape");
  await expect(box(page)).toHaveCount(0);
});

test("unchecking a book clears the chapters chosen in it", async ({ page }) => {
  await open(page);
  await chapter(page, "Genesis", 2).click();
  await book(page, "Genesis").uncheck();
  await expect(page.getByText("Choose a book to see its chapters.")).toBeVisible();
  await book(page, "Genesis").check();
  await expect(page.locator(".chapters [aria-pressed=true]")).toHaveCount(0);
});

test("on a phone it sits above the panel and stays on screen when open", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page);
  for (const n of [2, 10, 13, 14]) await chapter(page, "Genesis", n).click();
  await bubble(page).click();
  const open_ = (await box(page).boundingBox())!;
  const pill = (await bubble(page).boundingBox())!;
  const panel = (await page.locator(".panel").boundingBox())!;
  expect(open_.y).toBeGreaterThanOrEqual(0);
  expect(open_.x).toBeGreaterThanOrEqual(0);
  expect(pill.y + pill.height).toBeLessThanOrEqual(panel.y);
});
