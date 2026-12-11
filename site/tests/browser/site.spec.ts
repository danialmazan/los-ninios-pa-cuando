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
  await expect(page.locator("#edad .ghost")).toHaveCount(51);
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
  await expect(page.locator("#cien-mujeres").getByRole("button", { name: "Tu año, 1962" })).toBeVisible();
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
  await expect(page.locator("#edad .plot svg")).toHaveAttribute("aria-label", /Edad mediana al segundo hijo: 27,/);
});

test("the number: Spain and the other countries", async ({ page }) => {
  await page.goto("./?y=1964");
  await expect(page.locator(".yours")).toContainText("En 1964, el año en que naciste: 3,02 hijos por mujer.");
  await page.getByRole("radio", { name: "Otros países, 2024" }).check();
  await expect(page).toHaveURL(/vista=paises/);
  await expect(page.locator("#hijos-por-mujer .plot svg")).toHaveAttribute("aria-label", /España, 1,10; Corea del Sur, 0,75/);
});

test("births split: both comparisons add up on the page", async ({ page }) => {
  await page.goto("./");
  const chart = page.locator("#nacimientos .plot svg");
  await expect(chart).toHaveAttribute("aria-label", /2008, 519\.000; .*−33\.000; Son mayores, −64\.000; .*−100\.000; .*321\.000/);
  await page.getByRole("radio", { name: "1976 → 2025" }).check();
  await expect(chart).toHaveAttribute("aria-label", /Hay más mujeres.*\+113\.000/);
});

test("timing: three steps", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#efecto-del-retraso");
  await expect(fig.locator(".later-gap")).toHaveCount(1);
  await fig.getByRole("radio", { name: "1. La cifra" }).check();
  await expect(fig.locator(".later-gap, .later-band")).toHaveCount(0);
  await expect(page).toHaveURL(/paso=1/);
});

test("none or fewer: the split matches the headline and follows the years chosen", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#menos-o-ninguno-parte");
  await expect(fig.locator(".step")).toHaveText("Las nacidas en 1973 tuvieron 1,17 hijos menos que las nacidas en 1940:");
  await expect(fig.locator(".split li b")).toHaveText(["−0,95", "−0,22"]);
  const [from, to] = [fig.getByRole("combobox").nth(0), fig.getByRole("combobox").nth(1)];
  await from.selectOption("1960"); await to.selectOption("1965");
  await expect(fig.locator(".step")).toContainText("nacidas en 1965");
  await expect(page).toHaveURL(/de=1960/);
  await from.selectOption("1970"); // the second year has to stay after the first
  await expect(to).toHaveValue("1971");
  await from.selectOption("1907"); await to.selectOption("1940"); // smaller families, but also fewer women without children
  await expect(fig.locator(".split li b")).toHaveText(["−0,17", "+0,29"]);
  await expect(fig.locator(".split li em")).toHaveText(["", ""]);
  await expect(fig).toContainText("Una parte sube la media y la otra la baja.");
});

test("still childless: age, birth year and ages with no data yet", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#sin-hijos-a-los-35"), value = fig.locator(".readout b");
  await expect(value).toHaveText(["37", "24"]);
  await fig.locator("input[type=range]").fill("44");
  await expect(value).toHaveText(["22", "17"]);
  await page.getByLabel("¿En qué año naciste?").fill("1990");
  await expect(value).toHaveText(["–", "17"]);
  await expect(fig.locator(".readout")).toContainText("aún sin datos a esa edad");
});

test("education: measure and scenario", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#estudios");
  await expect(fig.locator(".step")).toHaveText("De cada 100 nacidas en 1967–1973, 22 no han tenido hijos. Entre las nacidas en 1941–1945 eran 12.");
  await fig.getByRole("radio", { name: "los de 1941–1945" }).check();
  await expect(fig.locator(".step")).toContainText("serían 18 de cada 100 en lugar de 22");
  await expect(page).toHaveURL(/mezcla=1941/);
  await fig.getByRole("radio", { name: "Hijos por mujer" }).check();
  await expect(fig.locator(".step")).toContainText("la media sería de 1,62 en lugar de 1,49");
});

test("born abroad: three views, regions and countries", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#nacidas-en-el-extranjero");
  await expect(fig.locator(".readout b")).toHaveText(["1,19", "1,11", "1,09"]);
  await fig.getByRole("combobox").selectOption("africa");
  await expect(fig.locator(".readout b")).toHaveText(["2,24", "1,11", "1,09"]);
  await fig.getByRole("radio", { name: "Por país" }).check();
  await expect(fig.locator(".plot .name")).toHaveCount(15);
  await fig.getByRole("radio", { name: "Los 42" }).check();
  await expect(fig.locator(".plot .name")).toHaveCount(42);
  await fig.getByRole("radio", { name: "Nacimientos", exact: true }).check();
  await expect(fig.locator(".readout b")).toHaveText([/34,4/, /26,1/]);
  await expect(page).toHaveURL(/ver=nacimientos/);
});

test("regions: tiles, the list, the year and the years without data", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#comunidades"), value = fig.locator(".readout b");
  await expect(fig.locator(".tile")).toHaveCount(19);
  await expect(value).toHaveText(["0,83", "1,11"]);
  await fig.locator(".tile", { hasText: "MUR" }).click();
  await expect(fig.getByRole("combobox")).toHaveValue("14");
  await expect(value).toHaveText(["1,33", "1,11"]);
  await expect(page).toHaveURL(/comunidad=14/);
  await fig.locator("input[type=range]").fill("1980");
  await expect(fig.locator(".controls .year")).toHaveText("1980");
  await fig.getByRole("radio", { name: "Origen" }).check(); // no data before 2007
  await expect(fig.locator(".controls .year")).toHaveText("2007");
  await expect(fig.locator("input[type=range]")).toHaveAttribute("min", "2007");
});

test("the menu keeps the current chapter in sight", async ({ page }) => {
  await page.goto("./#comunidades");
  const link = page.locator(".menu a[aria-current]");
  await expect(link).toHaveText("Quiénes y dónde");
  await expect.poll(async () => { const b = await link.boundingBox(); return b && b.x >= 0 && b.x + b.width <= page.viewportSize()!.width; }).toBe(true);
});

test("every figure can be saved as an image and as data", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
  await page.goto("./");
  await expect(page.locator(".chart-menu")).toHaveCount(10);
  for (const menu of await page.locator(".chart-menu").all()) {
    const png = page.waitForEvent("download"); await menu.getByRole("button", { name: "Compartir" }).click();
    expect(readFileSync(await (await png).path()).length).toBeGreaterThan(30_000);
    const csv = page.waitForEvent("download"); await menu.getByRole("button", { name: "CSV" }).click();
    expect(readFileSync(await (await csv).path(), "utf8")).not.toMatch(/undefined|NaN/);
    await menu.getByRole("button", { name: "Ver tabla" }).click();
    expect(await menu.locator("table").innerText()).not.toMatch(/undefined|NaN/);
    await page.waitForTimeout(300); // Chrome drops the 11th download when they come within about a second
  }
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
