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
const bubble = (page: Page) => page.locator(".checklist-bubble");
const box = (page: Page) => page.locator(".checklist-box");

test.beforeEach(({ context }) => stubMap(context));

test("the map bubble lists what's selected and can unselect it", async ({ page }) => {
  await open(page);
  await chapter(page, "Genesis", 2).click();
  await book(page, "Exodus").click();
  await expect(bubble(page)).toContainText("3");
  await bubble(page).click();
  await box(page).getByRole("checkbox", { name: "Genesis 2", exact: true }).click();
  await expect(chapter(page, "Genesis", 2)).toHaveAttribute("aria-pressed", "false");
  await box(page).getByRole("checkbox", { name: /^Exodus/ }).click();
  await expect(book(page, "Exodus")).toHaveAttribute("aria-pressed", "false");
  await expect(box(page).locator("h2")).toHaveText("Selected 1");
  await box(page).getByRole("button", { name: "Clear all" }).click();
  await expect(box(page)).toContainText("Nothing is selected.");
  await expect(book(page, "Genesis")).toHaveAttribute("aria-pressed", "false");
  await page.keyboard.press("Escape");
  await expect(box(page)).toHaveCount(0);
});

test("removing a book clears the chapters chosen in it", async ({ page }) => {
  await open(page);
  await chapter(page, "Genesis", 2).click();
  await book(page, "Genesis").click();
  await expect(page.getByText("Choose a book to see its chapters.")).toBeVisible();
  await book(page, "Genesis").click();
  await expect(page.locator(".chapters [aria-pressed=true]")).toHaveCount(0);
});

test("on a phone it opens in place at the top right and stays clear of the panel", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 700 });
  await open(page);
  for (const n of [2, 10, 13, 14]) await chapter(page, "Genesis", n).click();
  const pill = (await bubble(page).boundingBox())!;
  await bubble(page).click();
  await expect(bubble(page)).toHaveCount(0);
  const opened = (await box(page).boundingBox())!;
  const panel = (await page.locator(".panel").boundingBox())!;
  expect(opened.y).toBe(pill.y);
  expect(Math.round(opened.x + opened.width)).toBe(Math.round(pill.x + pill.width));
  expect(opened.x).toBeGreaterThanOrEqual(0);
  expect(opened.y + opened.height).toBeLessThanOrEqual(panel.y);
  await page.getByRole("button", { name: "Collapse selected" }).click();
  expect(await bubble(page).boundingBox()).toEqual(pill);
});

test("keyboard focus follows the caret when a box opens and closes", async ({ page }) => {
  await open(page);
  await bubble(page).getByRole("button").focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Collapse selected" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(bubble(page).getByRole("button")).toBeFocused();
});

test.describe("with motion allowed", () => {
  test.use({ contextOptions: { reducedMotion: "no-preference" } });
  for (const [name, closed, opened] of [["Selected", ".checklist-bubble", ".checklist-box"], ["place details", ".info-bubble", ".card"]])
    test(`the ${name} box grows and shrinks smoothly`, async ({ page }) => {
      await open(page);
      if (opened === ".card") await page.locator(".card .card-toggle").click();
      await page.locator(`${closed}:not([data-animating])`).waitFor();
      // Looks at the animation itself, since how many frames get drawn depends on the machine.
      const grow = (selector: string) => page.evaluate(async (s) => {
        const el = document.querySelector<HTMLElement>(s)!;
        el.querySelector<HTMLElement>("button[aria-expanded]")!.click();
        await new Promise((r) => setTimeout(r));
        const size = el.getAnimations().find((a) => (a.effect as KeyframeEffect).getKeyframes().some((k) => "width" in k))!;
        const [from, to] = (size.effect as KeyframeEffect).getKeyframes().map((k) => parseFloat(String(k.width)));
        await size.finished;
        await new Promise((r) => setTimeout(r, 50));
        return { from, to, width: el.getBoundingClientRect().width, animating: el.dataset.animating };
      }, selector);
      const opening = await grow(closed);
      const closing = await grow(opened);
      expect(opening.to).toBeGreaterThan(opening.from);
      expect(closing.to).toBeLessThan(closing.from);
      for (const { to, width, animating } of [opening, closing]) {
        expect(width).toBeCloseTo(to, 0);
        expect(animating).toBeUndefined();
      }
    });
});

for (const width of [360, 390, 820, 1000, 1280])
  test(`stays in the top right corner, clear of the info bubble, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 760 });
    await open(page);
    await page.locator(".chip", { hasText: "journey" }).click();
    const map = (await page.locator(".map").boundingBox())!;
    const overlaps = async (other: string) => {
      const a = (await bubble(page).boundingBox())!;
      const b = (await page.locator(other).boundingBox())!;
      return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
    };
    const pill = (await bubble(page).boundingBox())!;
    expect(Math.round(map.x + map.width - pill.x - pill.width)).toBe(10);
    expect(Math.round(pill.y - map.y)).toBe(10);
    expect(await overlaps(".card")).toBe(false);
    await page.getByRole("button", { name: "Collapse details" }).click();
    expect(await overlaps(".info-bubble")).toBe(false);
  });
