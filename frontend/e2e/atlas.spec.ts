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
const pressedChapters = (page: Page) => page.locator(".chapters [aria-pressed=true]");
const chapter = (page: Page, n: number) => page.getByRole("button", { name: new RegExp(`^Genesis ${n},`) });
const tab = (page: Page, name: string) => page.locator(".tabs").getByRole("button", { name });
const layers = (page: Page) => page.locator(".row input:checked");

let errors: string[];
test.beforeEach(async ({ page, context }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await stubMap(context);
});
test.afterEach(() => expect(errors).toEqual([]));

test("a first visit opens on Genesis 12 with no layers ticked and a visible map", async ({ page }) => {
  await open(page);
  await expect(pressedChapters(page)).toHaveText(["12"]);
  await expect(page.getByText("Places in Genesis 12 (9)")).toBeVisible();
  const box = await page.locator(".map canvas").boundingBox();
  expect(box!.width).toBeGreaterThan(600);
  expect(box!.height).toBeGreaterThan(600);
  await tab(page, "Legend").click();
  await expect(layers(page)).toHaveCount(0);
});

test("the map worker file is served", async ({ page }) => {
  const worker = page.waitForResponse(/maplibre-gl-worker\.mjs/);
  await open(page);
  expect((await worker).status()).toBe(200);
});

test("chapters stay on until clicked again", async ({ page }) => {
  await open(page);
  await chapter(page, 2).click();
  await chapter(page, 10).click();
  await expect(pressedChapters(page)).toHaveText(["2", "10", "12"]);
  await page.locator(".chip").first().click();
  await expect(pressedChapters(page)).toHaveText(["2", "10", "12"]);
  await chapter(page, 10).click();
  await expect(pressedChapters(page)).toHaveText(["2", "12"]);
  await page.getByRole("button", { name: "Clear Genesis chapters" }).click();
  await expect(pressedChapters(page)).toHaveCount(0);
});

test("the Gospels are available, and their places can be found", async ({ page }) => {
  await open(page);
  for (const book of ["Matthew", "Mark", "Luke", "John"])
    await expect(page.locator(".books nav").getByRole("checkbox", { name: book, exact: true })).toBeEnabled();
  await page.locator(".books nav").getByRole("checkbox", { name: "John", exact: true }).click();
  await page.getByRole("button", { name: /^John 18,/ }).click();
  await page.locator(".chip", { hasText: "Kidron valley" }).click();
  await expect(page.locator(".card")).toContainText("John 18:1");
});

test("choices survive a reload, and a cleared book stays cleared", async ({ page }) => {
  await open(page);
  await chapter(page, 14).click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.reload();
  await expect(pressedChapters(page)).toHaveText(["12", "14"]);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.locator(".books nav").getByRole("checkbox", { name: "Genesis", exact: true }).click();
  await page.reload();
  await expect(page.getByText("Choose a book to see its chapters.")).toBeVisible();
});

test("a saved default can be restored and forgotten", async ({ page }) => {
  await open(page);
  await tab(page, "Legend").click();
  await page.locator(".row input").first().check();
  await page.getByRole("button", { name: "Save as default" }).click();
  await page.getByRole("button", { name: "Show all", exact: true }).click();
  await expect(layers(page)).toHaveCount(122);
  await page.getByRole("button", { name: "Reset to my default" }).click();
  // Hebron is listed under both Abraham's family and Cities.
  await expect(layers(page)).toHaveCount(2);
  await page.getByRole("button", { name: "Forget my default" }).click();
  await expect(page.getByRole("button", { name: "Reset to my default" })).toHaveCount(0);
});

test("searching and finding a place opens its card, and the map itself is clickable", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("checkbox", { name: "Genesis", exact: true }).click();
  await tab(page, "Legend").click();
  await page.getByPlaceholder(/Search/).fill("hatusa");
  await page.locator(".row input").first().check();
  await page.getByRole("button", { name: "Find Hattusa on the map" }).click();
  await expect(page.locator(".card h2")).toHaveText("Hattusa");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.locator(".card")).toHaveCount(0);
  const box = (await page.locator(".map").boundingBox())!;
  await expect(async () => {
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(page.locator(".card h2")).toHaveText("Hattusa", { timeout: 500 });
  }).toPass();
});

test("a hovered card goes away when its list entry is filtered out", async ({ page }) => {
  await open(page);
  await tab(page, "Legend").click();
  await page.locator(".row").nth(1).hover();
  await expect(page.locator(".card")).toBeVisible();
  await page.getByPlaceholder(/Search/).focus();
  await page.keyboard.type("hattusa");
  await expect(page.locator(".row")).toHaveCount(1);
  await expect(page.locator(".card h2", { hasText: "Beer-lahai-roi" })).toHaveCount(0);
});

test("two tabs don't overwrite each other", async ({ page, context }) => {
  await open(page);
  const other = await context.newPage();
  await open(other);
  await tab(other, "Legend").click();
  await other.getByRole("button", { name: "Show all", exact: true }).click();
  await expect(layers(page)).toHaveCount(122);
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(layers(other)).toHaveCount(122);
});

test("works without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, type: string, ...rest: unknown[]) {
      return type.startsWith("webgl") ? null : Reflect.apply(original, this, [type, ...rest]);
    } as typeof original;
  });
  await open(page);
  await expect(page.locator(".problem")).toContainText("WebGL2");
  await chapter(page, 2).click();
  await expect(pressedChapters(page)).toHaveText(["2", "12"]);
});

test("says so when the base map can't load", async ({ page }) => {
  await page.route(/openfreemap\.org\/planet/, (r) => r.abort());
  await open(page);
  await expect(page.locator(".problem")).toContainText("base map");
});

test("works when the browser blocks storage", async ({ page }) => {
  await page.addInitScript(() => {
    const fail = () => { throw new DOMException("blocked", "SecurityError"); };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });
  await open(page);
  await expect(page.getByText(/blocking storage/)).toBeVisible();
  await expect(pressedChapters(page)).toHaveText(["12"]);
});

test("fits a phone without sideways scrolling or covering the scale", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await stubMap(context);
  const page = await context.newPage();
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".maplibregl-ctrl-attrib")).not.toHaveClass(/compact-show/);
  await context.close();
});

test.describe("on a phone", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  const height = async (page: Page, part: string) => Math.round((await page.locator(part).boundingBox())!.height);
  async function drag(page: Page, dy: number) {
    const grip = (await page.locator(".grip").boundingBox())!;
    const x = grip.x + grip.width / 2;
    const y = grip.y + grip.height / 2;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + dy, { steps: 8 });
    await page.waitForTimeout(150); // Pause so it counts as a drag, not a flick.
    await page.mouse.up();
  }

  test("the panel drags down to a strip, and up to nearly full", async ({ page }) => {
    await open(page);
    expect(await height(page, ".panel")).toBe(405);
    await drag(page, 340);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "peek");
    await expect.poll(() => height(page, ".panel")).toBe(84);
    await expect(page.locator(".panel-body")).toBeHidden();
    await drag(page, -700);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "full");
    await drag(page, 330);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
  });

  test("moving the panel never moves or resizes the map", async ({ page }) => {
    await open(page);
    const canvas = page.locator(".map canvas");
    const before = await canvas.boundingBox();
    expect(before!.height).toBe(844);
    // Watch for any camera movement, however brief.
    await expect.poll(() => page.evaluate(() => localStorage.getItem("sojourner:v3"))).not.toBeNull();
    const view = () => page.evaluate(() => JSON.stringify(JSON.parse(localStorage.getItem("sojourner:v3")!).view));
    const start = await view();
    for (const dy of [340, -700, 330, 300]) {
      await drag(page, dy);
      await page.waitForTimeout(300);
      expect(await canvas.boundingBox()).toEqual(before);
      expect(await view()).toBe(start);
    }
  });

  test("places are framed above the panel", async ({ page }) => {
    await open(page);
    await page.locator(".chip", { hasText: "Bethel" }).tap();
    const view = () => page.evaluate(() => JSON.parse(localStorage.getItem("sojourner:v3")!).view?.center[1] as number);
    // The camera centre sits south of Bethel (31.928), putting Bethel in the visible upper part.
    await expect.poll(view).toBeLessThan(31.9);
  });

  test("the grip works by tap and keyboard, and its position is remembered", async ({ page }) => {
    await open(page);
    await page.locator(".grip").tap();
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "peek");
    await page.reload();
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "peek");
    await page.locator(".grip").focus();
    await page.keyboard.press("ArrowUp");
    await page.keyboard.press("ArrowUp");
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "full");
  });

  test("finding a place lowers a full panel so the map shows", async ({ page }) => {
    await open(page);
    await drag(page, -400);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "full");
    await page.locator(".chip").first().tap();
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
    await expect(page.locator(".card")).toBeVisible();
  });

  /** A real touch swipe, which the browser may also treat as scrolling. */
  async function swipe(page: Page, x: number, y: number, dy: number) {
    const cdp = await page.context().newCDPSession(page);
    const send = (type: "touchStart" | "touchMove" | "touchEnd", py = 0) =>
      cdp.send("Input.dispatchTouchEvent", { type, touchPoints: type === "touchEnd" ? [] : [{ x, y: py }] });
    await send("touchStart", y);
    for (let i = 1; i <= 10; i++) {
      await send("touchMove", y + (dy * i) / 10);
      await page.waitForTimeout(16);
    }
    await page.waitForTimeout(150);
    await send("touchEnd");
  }

  test("pulling down anywhere on the panel collapses it, and the button toggles it", async ({ page }) => {
    await open(page);
    const body = (await page.locator(".panel-body").boundingBox())!;
    await swipe(page, body.x + 60, body.y + 20, 330);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "peek");
    await page.getByRole("button", { name: "Expand panel", exact: true }).tap();
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
    await page.getByRole("button", { name: "Collapse panel", exact: true }).tap();
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "peek");
  });

  test("scrolling the list doesn't move the panel", async ({ page }) => {
    await open(page);
    const body = (await page.locator(".panel-body").boundingBox())!;
    const top = () => page.locator(".panel-body").evaluate((e) => e.scrollTop);
    await swipe(page, body.x + 60, body.y + 250, -200);
    await expect.poll(top).toBeGreaterThan(50);
    await swipe(page, body.x + 60, body.y + 100, 60);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
  });

  test("a place card folds down to its name", async ({ page }) => {
    await open(page);
    await page.locator(".chip").first().tap();
    await expect(page.locator(".card p").first()).toBeVisible();
    await page.getByRole("button", { name: "Hide details" }).tap();
    await expect(page.locator(".card p")).toHaveCount(0);
    await expect(page.locator(".card h2")).toBeVisible();
  });

  test("collapses in landscape too", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page);
    await page.getByRole("button", { name: "Collapse panel", exact: true }).tap();
    await expect.poll(() => height(page, ".panel")).toBe(84);
  });

  test("the theme switch still works inside the drag area", async ({ page }) => {
    await open(page);
    await page.getByRole("switch", { name: "Dark mode" }).tap();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
  });
});
