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

test.beforeEach(({ context }) => stubMap(context));

test("several books can be viewed at once, each with its own chapters", async ({ page }) => {
  await open(page);
  await book(page, "Exodus").click();
  await chapter(page, "Exodus", 3).click();
  await expect(page.getByText("Places in Genesis 12; Exodus 3 (")).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Midian" })).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Shechem" })).toBeVisible();
  await page.reload();
  await expect(page.getByText("Places in Genesis 12; Exodus 3 (")).toBeVisible();
  await book(page, "Genesis").click();
  await expect(page.getByText("Places in Exodus 3 (")).toBeVisible();
  await expect(page.locator(".chip", { hasText: "Shechem" })).toHaveCount(0);
});

test("a choice saved by the previous version is kept", async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem("sojourner:v3", '{"book":"John","chapters":[4,18]}'));
  await open(page);
  await expect(page.getByText("Places in John 4, 18 (")).toBeVisible();
});
