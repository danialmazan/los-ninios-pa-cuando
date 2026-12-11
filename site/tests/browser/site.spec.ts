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
  await expect(page.locator("#cien-mujeres").getByRole("button", { name: "1962 (tu año)" })).toBeVisible();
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

test("the number: 2.1 is explained, and the other countries come and go", async ({ page }) => {
  await page.goto("./?y=1964");
  const fig = page.locator("#hijos-por-mujer");
  await expect(fig.getByRole("note")).toContainText("¿Por qué 2,1, y no 2?");
  await expect(page.locator(".yours")).toContainText("3,02 hijos por mujer.");
  await expect(fig.locator(".peer")).toHaveCount(0);
  await fig.getByRole("button", { name: "Mostrar otros países" }).click();
  await expect(page).toHaveURL(/vista=paises/);
  await expect(fig.locator(".peer")).toHaveCount(9);
  await expect(fig.locator(".plot svg")).toHaveAttribute("aria-label", /España, 1,10; Corea del Sur, 0,75/);
  await fig.getByRole("button", { name: "Ocultar otros países" }).click();
  await expect(fig.locator(".peer")).toHaveCount(0);
});

test("births split: from 1980, from another year and from the reader's", async ({ page }) => {
  await page.goto("./?y=1990");
  const fig = page.locator("#nacimientos"), chart = fig.locator(".plot svg");
  await expect(fig.getByRole("combobox")).toHaveValue("1980");
  await expect(chart).toHaveAttribute("aria-label", /1980, 571\.000; Hay más mujeres.*\+85\.000; .*−35\.000; .*−299\.000; .*321\.000/);
  await fig.getByRole("combobox").selectOption("2008");
  await expect(chart).toHaveAttribute("aria-label", /2008, 519\.000; Hay menos mujeres.*−33\.000; .*−64\.000; .*−100\.000; .*321\.000/);
  await expect(fig.locator(".note")).toContainText("30 tenían 40 o más en 2008, y 35 en 2025");
  await fig.getByRole("button", { name: "1990 (tu año)" }).click();
  await expect(page).toHaveURL(/desde=1990/);
  await fig.getByRole("button", { name: "1980" }).click();
  await expect(fig.getByRole("combobox")).toHaveValue("1980");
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
  await expect(fig.locator(".step")).toHaveText("Las nacidas en 1973 tuvieron, de media, 1,17 hijos menos que las nacidas en 1940. De esa diferencia:");
  await expect(fig.locator(".split li b")).toHaveText(["−0,95", "−0,22"]);
  await expect(fig.locator(".split small")).toHaveText(["de 2,95 a 1,82 hijos por madre", "de 12 a 21 de cada 100 mujeres"]);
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

test("still childless: the first and last birth years, the reader's, and ages with no data yet", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#sin-hijos-a-los-35"), value = fig.locator(".tally b");
  await expect(fig.locator(".tally-name")).toHaveText(["Nacidas en 1990", "Nacidas en 1960"]);
  await expect(value).toHaveText(["52", "22"]);
  await page.getByLabel("¿En qué año naciste?").fill("1980");
  await expect(fig.locator(".tally-name").nth(2)).toHaveText("Nacidas en 1980 (tu año)");
  await expect(value).toHaveText(["52", "22", "42"]);
  await fig.locator("input[type=range]").fill("44");
  await expect(value).toHaveText(["–", "16", "24"]);
  await expect(fig.locator(".tally")).toContainText("aún sin datos a esa edad");
});

test("education: three levels over six groups of birth years, and the scenario", async ({ page }) => {
  await page.goto("./?y=1962");
  const fig = page.locator("#estudios"), chart = fig.locator(".plot svg");
  await expect(fig.locator(".level-dot")).toHaveCount(18);
  await expect(chart).toHaveAttribute("aria-label", /Estudios básicos, 89; Estudios medios, 6; Estudios superiores, 5/);
  await expect(chart).toContainText("1962 (tu año)");
  await expect(fig.locator(".note")).toContainText("serían 18");
  const b = (await chart.boundingBox())!;
  await chart.hover({ position: { x: b.width * 0.12, y: 200 } });
  await expect(fig.locator(".tip")).toContainText("Nacidas en 1941–1945");
  await expect(fig.locator(".tip")).toContainText("26");
});

test("born abroad: the lines, the countries and the births", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#nacidas-en-el-extranjero"), chart = fig.locator(".plot svg");
  await expect(chart).toHaveAttribute("aria-label", /Nacidas en el extranjero: 1,70 → 1,19; Todas: 1,38 → 1,11; Nacidas en España: 1,31 → 1,09/);
  await fig.getByRole("combobox").selectOption("africa");
  await expect(chart).toHaveAttribute("aria-label", /^Nacidas en África: 3,42 → 2,24/);
  await fig.getByRole("radio", { name: "Por país" }).check();
  await expect(fig.locator(".plot .name")).toHaveCount(15);
  await chart.scrollIntoViewIfNeeded();
  await chart.hover({ position: { x: 200, y: 52 + 30 + 15 } }); // the second row
  await expect(fig.locator(".tip")).toHaveText("Marruecos2008–2010: 3,892023–2025: 2,31");
  await fig.getByRole("radio", { name: "Los 42" }).check();
  await expect(fig.locator(".plot .name")).toHaveCount(42);
  await fig.getByRole("radio", { name: "Nacimientos", exact: true }).check();
  await expect(page).toHaveURL(/ver=nacimientos/);
  await expect(chart).toHaveAttribute("aria-label", /Madre nacida en el extranjero: 21,6\s%, 2007; 34,4\s%, 2025/);
  await expect(fig.locator(".blank")).toHaveCount(1); // no birthplace before 2007
  await fig.getByRole("radio", { name: "Nacionalidad" }).check();
  await fig.getByRole("radio", { name: "Número" }).check();
  await expect(chart).toHaveAttribute("aria-label", /Madre extranjera: .*, 1996; 83\.800, 2025/);
  await expect(fig.locator(".blank")).toHaveCount(0);
});

test("regions: Madrid first, then any tile by click or with the arrow keys, and the years without data", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#comunidades"), chosen = fig.locator('.tile[aria-checked="true"]');
  await expect(fig.locator(".tile")).toHaveCount(19);
  await expect(chosen).toHaveAttribute("aria-label", "Madrid: 1,12");
  await expect(fig).toContainText("Madrid y España.");
  await fig.locator(".tile", { hasText: "MUR" }).click();
  await expect(chosen).toHaveAttribute("aria-label", "Murcia: 1,33");
  await expect(page).toHaveURL(/comunidad=14/);
  await page.keyboard.press("ArrowUp");
  await expect(chosen).toHaveAttribute("aria-label", /^Castilla-La Mancha/);
  await expect(chosen).toBeFocused();
  await fig.locator("input[type=range]").fill("1980");
  await expect(fig.locator(".controls .year")).toHaveText("1980");
  await fig.getByRole("radio", { name: "Origen" }).check(); // no data before 2007
  await expect(fig.locator(".controls .year")).toHaveText("2007");
  await expect(fig.locator("input[type=range]")).toHaveAttribute("min", "2007");
});

test("wanted: three views", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#hijos-deseados"), chart = fig.locator(".plot svg");
  await expect(chart).toHaveAttribute("aria-label", /1999: Ninguno, 12; Uno, 10; Dos, 49; Tres o más, 30\. 2,10 de media/);
  await fig.getByRole("radio", { name: "Tienen" }).check();
  await expect(chart).toHaveAttribute("aria-label", /2025: querían 1,99, tienen 1,48/);
  await expect(fig).toContainText("No comparable con los años anteriores");
  await fig.getByRole("radio", { name: "Razones" }).check();
  await expect(page).toHaveURL(/deseo=razones/);
  await expect(chart).toHaveAttribute("aria-label", /^Trabajo y conciliación: 31, 2025; 28, 2018\. Salud y edad: 30, 2025; 30, 2018/);
});

test("baby cheque: the dates and the two published effects", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#cheque-bebe");
  await expect(fig.locator(".plot svg")).toHaveAttribute("aria-label", /julio de 2007 a marzo de 2010.*\+3\s%, −6\s%: González y Trommlerová/);
  await expect(fig.locator(".source")).toContainText("Causa.");
});

test("the menu opens, marks the current chapter, goes to another and closes", async ({ page }) => {
  await page.goto("./#comunidades");
  const button = page.getByRole("button", { name: "Capítulos" }), list = page.locator("#chapters");
  await expect(list).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(list.getByRole("link")).toHaveCount(6);
  await expect(list.locator("a[aria-current]")).toHaveText("Quiénes y dónde");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden(); await expect(button).toBeFocused();
  await button.click(); await list.getByRole("link", { name: "El cheque-bebé" }).click();
  await expect(list).toBeHidden();
  await expect(page).toHaveURL(/#el-cheque-bebe/);
  await expect(page.locator("#el-cheque-bebe")).toBeInViewport();
});

test("every figure can be saved as an image and as data", async ({ page }) => {
  await page.addInitScript(() => { Object.defineProperty(navigator, "canShare", { value: undefined }); });
  await page.goto("./");
  await expect(page.locator(".chart-menu")).toHaveCount(12);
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
