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

test("a first visit opens on Genesis 12 with its places ticked in the legend and a visible map", async ({ page }) => {
  await open(page);
  await expect(pressedChapters(page)).toHaveText(["12"]);
  await expect(page.getByText("Places in Genesis 12 (10)")).toBeVisible();
  const box = await page.locator(".map canvas").boundingBox();
  expect(box!.width).toBeGreaterThan(600);
  expect(box!.height).toBeGreaterThan(600);
  await tab(page, "Legend").click();
  await expect(layers(page)).toHaveCount(12);
});

test("the map worker file is served", async ({ page }) => {
  const worker = page.waitForResponse(/maplibre-gl-worker\.mjs/);
  await open(page);
  expect((await worker).status()).toBe(200);
});

test("every visit starts over at Genesis 12, whatever was chosen or saved before", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => localStorage.setItem("sojourner:v3", '{"selection":{"John":[4]},"tab":"legend","theme":"dark","sheet":"peek"}'));
  await open(page);
  await expect(page.getByText("Places in Genesis 12 (10)")).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await chapter(page, 14).click();
  await page.locator(".chip").first().click();
  await tab(page, "Legend").click();
  await page.getByRole("button", { name: "Show all", exact: true }).click();
  await expect(layers(page)).toHaveCount(395);
  await page.reload();
  await expect(pressedChapters(page)).toHaveText(["12"]);
  await expect(page.locator(".card")).toContainText("Choose a place");
  await tab(page, "Legend").click();
  await expect(layers(page)).toHaveCount(12);
});

test("the chosen chapters carry into the legend, where places can be added or hidden", async ({ page }) => {
  await open(page);
  await chapter(page, 12).click();
  await chapter(page, 36).click();
  await tab(page, "Legend").click();
  // Genesis 36's seven places, one of which has two legend entries.
  const row = (label: string) => page.locator(".row", { has: page.getByRole("button", { name: `Find ${label} on the map`, exact: true }) }).first().locator("input");
  await expect(row("Edom")).toBeChecked();
  await expect(row("Mt Seir")).toBeChecked();
  await expect(row("Egypt")).not.toBeChecked();
  await expect(page.locator(".checklist-bubble")).toBeVisible();
  const before = await layers(page).count();
  await row("Egypt").check();
  await row("Edom").uncheck();
  await expect(layers(page)).toHaveCount(before);
  await tab(page, "Books of the Bible").click();
  await expect(pressedChapters(page)).toHaveText(["36"]);
  await tab(page, "Legend").click();
  await expect(row("Egypt")).toBeChecked();
  await expect(row("Edom")).not.toBeChecked();
  // Choosing the chapter again brings back what was hidden; added places stay.
  await tab(page, "Books of the Bible").click();
  await chapter(page, 36).click();
  await chapter(page, 36).click();
  await tab(page, "Legend").click();
  await expect(row("Edom")).toBeChecked();
  await expect(row("Egypt")).toBeChecked();
});

test("light or dark is remembered, and followed in other tabs", async ({ page, context }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  const other = await context.newPage();
  await other.emulateMedia({ colorScheme: "light" });
  await open(other);
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(other.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

for (const { device, saved, color } of [
  { device: "light", saved: null, color: "rgb(255, 255, 255)" },
  { device: "dark", saved: null, color: "rgb(0, 0, 0)" },
  { device: "light", saved: "dark", color: "rgb(0, 0, 0)" },
  { device: "dark", saved: "light", color: "rgb(255, 255, 255)" },
] as const)
  test(`loading is a plain screen (${device} device, ${saved ?? "no"} saved theme)`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: device });
    if (saved) await page.addInitScript((t) => localStorage.setItem("sojourner:theme", t), saved);
    // Hold the page's scripts back so it stays in its loading state.
    let release = () => {};
    const held = new Promise<void>((r) => { release = r; });
    await page.route(/_next\/.*\.js/, async (route) => { await held; await route.continue(); });
    await page.goto("./", { waitUntil: "commit" });
    const screen = page.locator(".loading");
    await expect(screen).toHaveCSS("background-color", color);
    await expect(page.locator("body")).toHaveText("", { useInnerText: true });
    expect(await screen.boundingBox()).toEqual({ x: 0, y: 0, width: 1280, height: 800 });
    release();
    await expect(page.locator(".panel")).toBeVisible();
    await expect(screen).toHaveCount(0);
  });

test("the theme switch works when the browser blocks storage", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.addInitScript(() => {
    const fail = () => { throw new DOMException("blocked", "SecurityError"); };
    Storage.prototype.getItem = fail;
    Storage.prototype.setItem = fail;
  });
  await open(page);
  await page.getByRole("switch", { name: "Dark mode" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("only light or dark is written to the browser's storage", async ({ page }) => {
  await open(page);
  await chapter(page, 14).click();
  await page.locator(".chip").first().click();
  await page.getByRole("switch", { name: "Dark mode" }).click();
  expect(await page.evaluate(() => [...Object.keys(localStorage), ...Object.keys(sessionStorage)])).toEqual(["sojourner:theme"]);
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
    await expect(page.locator(".books nav").getByRole("button", { name: book, exact: true })).toBeEnabled();
  await page.locator(".books nav").getByRole("button", { name: "John", exact: true }).click();
  await page.getByRole("button", { name: /^John 18,/ }).click();
  await page.locator(".chip", { hasText: "Kidron valley" }).click();
  await expect(page.locator(".card")).toContainText("John 18:1");
});

test("Joshua is available, with the tribes and the conquest", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "Joshua", exact: true }).click();
  await page.getByRole("button", { name: /^Joshua 10,/ }).click();
  await page.locator(".chip", { hasText: "Beth-horon" }).click();
  await expect(page.locator(".card")).toContainText("hailstones");
  await expect(page.locator('.walker[data-journey="j-joshua"]')).toBeVisible();
});

test("Judges and Ruth are available", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "Ruth", exact: true }).click();
  await page.getByRole("button", { name: /^Ruth 1,/ }).click();
  await expect(page.locator('.walker[data-journey="j-naomi"]')).toBeVisible();
  await page.locator(".books nav").getByRole("button", { name: "Judges", exact: true }).click();
  await page.getByRole("button", { name: /^Judges 7,/ }).click();
  await page.locator(".chip", { hasText: "Spring of Harod" }).click();
  await expect(page.locator(".card")).toContainText("three hundred");
});

test("1 Samuel is available, with the ark and David's flight", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "1 Samuel", exact: true }).click();
  await page.getByRole("button", { name: /^1 Samuel 24,/ }).click();
  await page.locator(".chip", { hasText: "En-gedi" }).click();
  await expect(page.locator(".card")).toContainText("spares Saul");
  await expect(page.locator('.walker[data-journey="j-david"]')).toBeVisible();
});

test("Acts is available, with Paul's journeys and the voyage to Rome", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "Acts", exact: true }).click();
  await page.getByRole("button", { name: /^Acts 28,/ }).click();
  await page.locator(".chip", { hasText: "Malta" }).click();
  await expect(page.locator(".card")).toContainText("Acts 28:1–10");
  // Genesis 12 is still chosen too, so Abraham walks alongside Paul.
  await expect(page.locator('.walker[data-journey="j-paul-rome"]')).toBeVisible();
});

test("searching and finding a place opens its card, and the map itself is clickable", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "Genesis", exact: true }).click();
  await tab(page, "Legend").click();
  await page.getByPlaceholder(/Search/).fill("hatusa");
  await page.locator(".row input").first().check();
  await page.getByRole("button", { name: "Find Hattusa on the map" }).click();
  await expect(page.locator(".card h2")).toHaveText("Hattusa");
  const box = (await page.locator(".map").boundingBox())!;
  // Show something else first, so the map click is what brings Hattusa back.
  await page.getByPlaceholder(/Search/).fill("ashur");
  await page.locator(".row", { hasText: "Ashur" }).first().hover();
  await expect(page.locator(".card h2")).not.toHaveText("Hattusa");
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

test("the note about approximate borders stays in view while the list scrolls", async ({ page }) => {
  await open(page);
  await tab(page, "Legend").click();
  const footer = page.locator(".panel footer");
  for (const top of [0, 100000]) {
    await page.locator(".panel-body").evaluate((el, y) => el.scrollTo(0, y), top);
    await expect(footer).toBeInViewport({ ratio: 1 });
  }
});

test("the books and the chapters scroll on their own", async ({ page }) => {
  await open(page);
  await page.locator(".books nav").getByRole("button", { name: "Acts", exact: true }).click();
  const scrolled = (selector: string) => page.locator(selector).evaluate((e) => e.scrollTop);
  await page.locator(".books nav").hover();
  await page.mouse.wheel(0, 600);
  await expect.poll(() => scrolled(".books nav")).toBeGreaterThan(100);
  expect(await scrolled(".books > div")).toBe(0);
  expect(await scrolled(".panel-body")).toBe(0);
  await expect(page.locator(".tabs")).toBeInViewport();
  await page.locator(".books > div").hover();
  await page.mouse.wheel(0, 300);
  await expect.poll(() => scrolled(".books > div")).toBeGreaterThan(50);
  await page.locator(".books nav").getByRole("button", { name: "Revelation", exact: true }).scrollIntoViewIfNeeded();
  await expect(page.locator(".books nav").getByRole("button", { name: "Revelation", exact: true })).toBeInViewport();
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

test("fits a phone without sideways scrolling or covering the scale", async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await stubMap(context);
  const page = await context.newPage();
  await open(page);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  await expect(page.locator(".maplibregl-ctrl-attrib")).not.toHaveClass(/compact-show/);
  await context.close();
});

/** The books and chapters scroll as two lists, and the panel around them doesn't scroll. */
async function expectSplitLists(page: Page) {
  await tab(page, "Books of the Bible").click();
  const lists = page.locator(".books > *");
  await expect(lists).toHaveCount(2);
  for (const list of await lists.all()) {
    expect(await list.evaluate((e) => getComputedStyle(e).overflowY)).toBe("auto");
    expect(await list.evaluate((e) => e.getBoundingClientRect().height)).toBeGreaterThan(40);
  }
  expect(await page.locator(".books nav").evaluate((e) => e.scrollHeight > e.clientHeight)).toBe(true);
  expect(await page.locator(".panel-body").evaluate((e) => e.scrollHeight <= e.clientHeight + 1)).toBe(true);
}

test("a short window, as in split screen, keeps the side panel and its two lists", async ({ page }) => {
  await page.setViewportSize({ width: 1200, height: 450 });
  await open(page);
  expect(await page.locator(".panel").evaluate((e) => getComputedStyle(e).position)).not.toBe("absolute");
  await expectSplitLists(page);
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
    await expect.poll(() => height(page, ".panel")).toBe(72);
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
    const view = () => page.locator(".map").getAttribute("data-camera");
    await page.locator(".chip", { hasText: "Bethel" }).tap();
    // Wait for the flight to Bethel to finish.
    await expect.poll(async () => Number((await view())?.split(",")[1] ?? 99)).toBeLessThan(31.9);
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
    const view = () => page.locator(".map").getAttribute("data-camera").then((c) => (c ? Number(c.split(",")[1]) : 99));
    // The camera centre sits south of Bethel (31.928), putting Bethel in the visible upper part.
    await expect.poll(view).toBeLessThan(31.9);
  });

  test("the grip works by tap and keyboard", async ({ page }) => {
    await open(page);
    await page.locator(".grip").tap();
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

  test("the books scroll on their own, without moving the panel", async ({ page }) => {
    await open(page);
    await expect(page.locator(".panel-body > .intro")).toBeHidden();
    const nav = (await page.locator(".books nav").boundingBox())!;
    const top = (selector: string) => page.locator(selector).evaluate((e) => e.scrollTop);
    await swipe(page, nav.x + 40, nav.y + nav.height - 20, -150);
    await expect.poll(() => top(".books nav")).toBeGreaterThan(50);
    expect(await top(".books > div")).toBe(0);
    await swipe(page, nav.x + 40, nav.y + 30, 40);
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
  });

  test("keeps the books and chapters as two lists in landscape", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page);
    await expectSplitLists(page);
  });

  test("collapses in landscape too", async ({ page }) => {
    await page.setViewportSize({ width: 844, height: 390 });
    await open(page);
    await page.getByRole("button", { name: "Collapse panel", exact: true }).tap();
    await expect.poll(() => height(page, ".panel")).toBe(72);
  });

  test("the theme switch still works inside the drag area", async ({ page }) => {
    await open(page);
    await page.getByRole("switch", { name: "Dark mode" }).tap();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.locator(".panel")).toHaveAttribute("data-sheet", "half");
  });
});
