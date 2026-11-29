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

const book = (page: Page, name: string) => page.locator(".books nav").getByRole("button", { name, exact: true });
const chapter = (page: Page, b: string, n: number) => page.getByRole("button", { name: new RegExp(`^${b} ${n},`) });

test.beforeEach(({ context }) => stubMap(context));

test("several books can be viewed at once, each with its own chapters", async ({ page }) => {
  await open(page);
  await book(page, "Exodus").click();
  await chapter(page, "Exodus", 3).click();
  await expect(page.getByText("Places in Genesis 12; Exodus 3 (")).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Midian" })).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Shechem" })).toBeVisible();
  await book(page, "Genesis").click();
  await expect(page.getByText("Places in Exodus 3 (")).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Shechem" })).toHaveCount(0);
});

test("a book can be collapsed without losing its chapters", async ({ page }) => {
  await open(page);
  const fold = (name: string) => page.locator(".fold", { hasText: name });
  await expect(page.locator(".fold")).toHaveCount(0);
  await chapter(page, "Genesis", 2).click();
  await book(page, "Exodus").click();
  const places = await page.getByText(/^Places in/).textContent();
  await fold("Genesis").click();
  await expect(chapter(page, "Genesis", 2)).toBeHidden();
  await expect(page.getByLabel("Genesis chapters", { exact: true })).toContainText("Ch. 2, 12");
  await expect(chapter(page, "Exodus", 3)).toBeVisible();
  await expect(book(page, "Genesis")).toHaveAttribute("aria-pressed", "true");
  await fold("Exodus").click();
  await expect(page.getByLabel("Exodus chapters", { exact: true })).toContainText("Whole book");
  expect(await page.getByText(/^Places in/).textContent()).toBe(places);
  await fold("Genesis").click();
  await expect(chapter(page, "Genesis", 2)).toHaveAttribute("aria-pressed", "true");
  await expect(chapter(page, "Genesis", 12)).toHaveAttribute("aria-pressed", "true");
  // Removing and choosing a book again starts it unfolded, and a lone book is always open.
  await book(page, "Exodus").click();
  await expect(page.locator(".fold")).toHaveCount(0);
  await book(page, "Exodus").click();
  await expect(chapter(page, "Exodus", 3)).toBeVisible();
});
