import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";

const f05 = JSON.parse(readFileSync(new URL("../../../exports/web/v1/figures/f05.json", import.meta.url), "utf8"));
const women = (y: number): number[] => f05.women[f05.year.indexOf(y)];

// No outside scripts (the shared footer and analytics), so the tests don't depend on the network.
test.beforeEach(async ({ page }) => { await page.route(/danielalmazan\.com|cloudflareinsights\.com/, (r) => r.abort()); });

const errors = (page: Page) => {
  const list: string[] = [];
  page.on("pageerror", (e) => list.push(e.message));
  page.on("console", (m) => { if (m.type() === "error" && !/ERR_FAILED|net::/.test(m.text())) list.push(m.text()); });
  return list;
};
const counts = async (page: Page) => (await page.locator(".counts li b").first().waitFor(), await page.locator(".counts li b").allTextContents()).map(Number);
const drawn = (page: Page) => page.evaluate(() => [3, 2, 1, 0].map((k) => document.querySelectorAll(`.pages .page.k${k}`).length));

test("opens in Spanish with the numbers filled in and no errors", async ({ page }) => {
  const errs = errors(page);
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Y los niños pa’ cuándo?");
  await expect(page.locator(".strokes path")).toHaveCount(51);
  await expect(page.locator(".pages .page")).toHaveCount(100);
  await expect(page.locator(".plot .ghost")).toHaveCount(51);
  expect(await page.locator("body").innerText()).not.toMatch(/[{}]|undefined|NaN/);
  expect(errs).toEqual([]);
});

test("light by default, and dark stays once chosen", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.getByRole("button", { name: "Cambiar entre claro y oscuro" }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("the seal goes through the years and comes back to the latest", async ({ page }) => {
  await page.goto("./");
  const seal = page.locator(".seal button"), unit = page.locator(".seal .unit");
  await expect(page.locator(".strokes path")).toHaveCount(51);
  await expect(unit).toHaveText("hijos por mujer, 2025");
  await seal.focus(); await page.keyboard.press("Enter");
  await expect(unit).toHaveText(/, (19|200|201)/);
  await expect(page.locator(".strokes path.on")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(unit).toHaveText("hijos por mujer, 2025");
  await expect(page.locator(".seal .big")).toHaveText("1,11");
});

test("100 women: buttons, keyboard and URL", async ({ page }) => {
  await page.goto("./");
  expect(await counts(page)).toEqual([3, 2, 1, 0].map((k) => women(1940)[k]));
  await page.locator(".pick").getByRole("button", { name: "1973" }).click();
  expect(await counts(page)).toEqual([3, 2, 1, 0].map((k) => women(1973)[k]));
  expect(await drawn(page)).toEqual([3, 2, 1, 0].map((k) => women(1973)[k]));
  await expect(page.locator(".state")).toContainText("Modelizado");
  await expect(page).toHaveURL(/nacidas=1973/);
  await page.locator(".timeline input").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".born-in .year")).toHaveText("1972");
});

test("100 women: dragging never goes into the years without data", async ({ page }) => {
  await page.goto("./");
  const strip = page.locator(".timeline");
  await strip.scrollIntoViewIfNeeded();
  const b = (await strip.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.3, b.y + 90); await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.6, b.y + 90, { steps: 3 });
  await page.mouse.move(b.x + b.width * 0.995, b.y + 90, { steps: 3 }); await page.mouse.up();
  await expect(page.locator(".born-in .year")).toHaveText("1973");
});

test("playing moves the year, stops, and then writes the URL once", async ({ page }) => {
  await page.goto("./?nacidas=1969");
  await page.locator(".pick .play").click();
  await expect(page.locator(".born-in .year")).toHaveText("1973");
  await expect(page.locator(".pick .play")).toHaveAttribute("aria-label", "Reproducir");
  await expect(page).toHaveURL(/nacidas=1973/);
});

test("the reader's birth year moves the chart and is explained when there are no data", async ({ page }) => {
  await page.goto("./");
  const box = page.getByLabel("¿En qué año naciste?"), note = page.locator("#born-note");
  await box.fill("1962");
  await expect(note).toHaveText("Marcado: mujeres nacidas en 1962.");
  await expect(page.locator(".born-in .year")).toHaveText("1962");
  await expect(page.getByRole("button", { name: "Tu año, 1962" })).toBeVisible();
  await expect(page).toHaveURL(/y=1962/);
  await box.fill("1977"); await expect(note).toContainText("17 de diciembre");
  await box.fill("1992"); await expect(note).toContainText("aún pueden tener hijos");
  await box.fill("1850"); await expect(note).toContainText("entre 1907 y 2010");
  await expect(page).not.toHaveURL(/y=/);
});

test("ages: order, year and the missing-data fix", async ({ page }) => {
  await page.goto("./?anio=1979#edad");
  await expect(page.locator(".facts dd").first()).not.toHaveText("sin dato");
  await page.getByRole("radio", { name: "Segundo" }).check();
  await expect(page).toHaveURL(/hijo=2/);
  await expect(page.locator(".plot svg")).toHaveAttribute("aria-label", /Edad mediana al segundo hijo: 27,/);
});

test("switching language keeps the view", async ({ page }) => {
  await page.goto("./?y=1962&hijo=2&nacidas=1973#cien-mujeres");
  await page.getByRole("link", { name: "EN, English" }).click();
  await expect(page).toHaveURL(/\/en\/\?y=1962&hijo=2&nacidas=1973#cien-mujeres$/);
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".born-in .year")).toHaveText("1973");
  await expect(page.locator(".state")).toContainText("Modelled");
});

test("CSV, image and table", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
  await page.goto("./?nacidas=1973");
  const menu = page.locator("#cien-mujeres .chart-menu");
  const csv = page.waitForEvent("download"); await menu.getByRole("button", { name: "CSV" }).click();
  const text = readFileSync(await (await csv).path(), "utf8");
  expect(text.trim().split("\r\n")).toHaveLength(f05.year.length + 1);
  expect(text).toMatch(/1973,.*Modelizado/);
  const png = page.waitForEvent("download"); await menu.getByRole("button", { name: "Compartir" }).click();
  expect(readFileSync(await (await png).path()).length).toBeGreaterThan(30_000);
  await menu.getByRole("button", { name: "Ver tabla" }).click();
  await expect(menu.locator("tbody tr")).toHaveCount(f05.year.length);
});

test("no control is left alone on a second line", async ({ page }) => {
  for (const path of ["./?y=1962", "./en/?y=1962"]) {
    await page.goto(path);
    await expect(page.locator(".pages .page")).toHaveCount(100);
    for (const row of [".explains", ".choice label", ".buttons > button", ".chart-menu > button"]) {
      const tops = await page.evaluate((sel) => {
        const group = sel.split(/ > | /)[0];
        return [...document.querySelectorAll(group)].map((g) => new Set([...(sel === group ? g.querySelectorAll(":scope > span:not(.vh)") : document.querySelectorAll(sel))]
          .filter((e) => g.contains(e)).map((e) => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); })).size);
      }, row);
      expect(Math.max(...tops), `${path} ${row}`).toBe(1);
    }
  }
});

for (const [path, name] of [["./", "ES"], ["./en/", "EN"]]) for (const scheme of ["light", "dark"] as const) {
  test(`${name} ${scheme}: no overflow and no serious accessibility problems`, async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem("los-ninos-tema", s), scheme);
    await page.goto(`${path}?y=1962&nacidas=1973`);
    await expect(page.locator(".pages .page")).toHaveCount(100);
    await page.locator(".site-footer").scrollIntoViewIfNeeded();
    const wide = await page.evaluate(() => ({
      page: document.documentElement.scrollWidth - innerWidth,
      cut: [...document.querySelectorAll("main svg text, main p, main summary, main h1, main h2, main h3, .topbar a, .topbar button")].filter((e) => {
        const r = e.getBoundingClientRect(); return r.width && !e.closest(".menu, .vh") && (r.left < -1 || r.right > innerWidth + 1);
      }).map((e) => e.textContent),
    }));
    expect(wide).toEqual({ page: expect.any(Number), cut: [] }); expect(wide.page).toBeLessThanOrEqual(0);
    await page.waitForTimeout(400); // colour transitions
    const r = await new AxeBuilder({ page }).analyze();
    expect(r.violations.filter((v) => v.impact === "serious" || v.impact === "critical").map((v) => `${v.id}: ${v.nodes.slice(0, 3).map((n) => n.target.join(" ")).join(" | ")}`)).toEqual([]);
  });
}
