import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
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
const birthYear = (page: Page) => page.locator("#inicio").getByLabel("¿En qué año naciste?");
/** Opens "about this chart", and the table inside it. */
const about = async (menu: Locator) => { await menu.getByRole("button", { name: "Sobre el gráfico" }).click(); await menu.getByRole("button", { name: "Ver tabla" }).click(); };
const choose = async (menu: Locator, name: string) => { await menu.getByRole("button", { name: "Compartir" }).first().click(); await menu.locator(".share li").getByRole("button", { name }).click(); };
const drawn = (page: Page) => page.evaluate(() => [3, 2, 1, 0].map((k) => document.querySelectorAll(`.pages .page.k${k}`).length));

test("opens in Spanish with the numbers filled in and no errors", async ({ page }) => {
  const errs = errors(page);
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("¿Y los niños pa’ cuándo?");
  await expect(page.locator(".seal .strokes path")).toHaveCount(51);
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
  await expect(page.locator(".seal .strokes path")).toHaveCount(51);
  await expect(unit).toHaveText("hijos por mujer, 2025");
  await seal.focus(); await page.keyboard.press("Enter");
  await expect(unit).toHaveText(/, (19|200|201)/);
  await expect(page.locator(".seal .strokes path.on")).toHaveCount(1);
  await page.keyboard.press("Enter");
  await expect(unit).toHaveText("hijos por mujer, 2025");
  await expect(page.locator(".seal .big")).toHaveText("1,11");
});

test("100 women: buttons, keyboard and URL", async ({ page }) => {
  await page.goto("./");
  expect(await counts(page)).toEqual([3, 2, 1, 0].map((k) => women(1940)[k]));
  await page.locator(".pick").getByRole("button", { name: "1980" }).click();
  expect(await counts(page)).toEqual([3, 2, 1, 0].map((k) => women(1980)[k]));
  expect(await drawn(page)).toEqual([3, 2, 1, 0].map((k) => women(1980)[k]));
  await expect(page.locator(".state")).toContainText("Modelizado");
  await expect(page).toHaveURL(/nacidas=1980/);
  await page.locator(".timeline input").focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator(".born-in .year")).toHaveText("1979");
});

test("100 women: dragging never goes into the years without data", async ({ page }) => {
  await page.goto("./");
  const strip = page.locator(".timeline");
  await strip.scrollIntoViewIfNeeded();
  const b = (await strip.boundingBox())!;
  await page.mouse.move(b.x + b.width * 0.3, b.y + 90); await page.mouse.down();
  await page.mouse.move(b.x + b.width * 0.6, b.y + 90, { steps: 3 });
  await page.mouse.move(b.x + b.width * 0.995, b.y + 90, { steps: 3 }); await page.mouse.up();
  await expect(page.locator(".born-in .year")).toHaveText("1980");
});

test("playing moves the year, stops, and then writes the URL once", async ({ page }) => {
  await page.goto("./?nacidas=1976");
  await page.locator(".pick .play").click();
  await expect(page.locator(".born-in .year")).toHaveText("1980");
  await expect(page.locator(".pick .play")).toHaveAttribute("aria-label", "Reproducir");
  await expect(page).toHaveURL(/nacidas=1980/);
});

test("the reader's birth year moves the chart and is explained when there are no data", async ({ page }) => {
  await page.goto("./");
  const box = birthYear(page), note = page.locator("#inicio .born-note");
  await box.fill("1962");
  await expect(note).toHaveText("Marcado: mujeres nacidas en 1962.");
  await expect(page.locator(".born-in .year")).toHaveText("1962");
  await expect(page.locator("#cien-mujeres").getByRole("button", { name: "1962 (tu año)" })).toBeVisible();
  await expect(page).toHaveURL(/y=1962/);
  await expect(page.locator("#tu-ficha").getByLabel("¿En qué año naciste?")).toHaveValue("1962"); // the same field, at the card
  await box.fill("1980"); await expect(note).toHaveText("Marcado: mujeres nacidas en 1980.");
  await expect(page.locator(".born-in .year")).toHaveText("1980");
  await box.fill("1992"); await expect(note).toContainText("aún pueden tener hijos");
  await box.fill("1850"); await expect(note).toContainText("entre 1907 y 2010");
  await expect(page).not.toHaveURL(/y=/);
});

test("Enter keeps the birth year and closes the keyboard, without moving the page", async ({ page }) => {
  await page.goto("./");
  for (const box of [birthYear(page), page.locator(".born.brief input")]) {
    await expect(box).toHaveAttribute("enterkeyhint", "done"); // not "next", which goes to the other field
    await box.scrollIntoViewIfNeeded();
    await box.fill("1988");
    const before = await page.evaluate(() => scrollY);
    await box.press("Enter");
    await expect(box).toHaveValue("1988");
    await expect(box).not.toBeFocused();
    await expect(page).toHaveURL(/1988/);
    await page.waitForTimeout(300); // long enough for a smooth scroll to show
    expect(Math.abs((await page.evaluate(() => scrollY)) - before)).toBeLessThan(2);
    expect(await page.evaluate(() => document.activeElement?.tagName)).toBe("BODY");
  }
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
  const boxes = (await fig.locator(".peers > g > text").evaluateAll((list) => list.map((e) => e.getBoundingClientRect()).map((b) => [b.top, b.bottom]))).sort((a, b) => a[0] - b[0]);
  expect(boxes).toHaveLength(9);
  boxes.forEach((b, i) => { if (i) expect(b[0], "country names on separate lines").toBeGreaterThan(boxes[i - 1][1] - 5); });
  await fig.getByRole("button", { name: "Ocultar otros países" }).click();
  await expect(fig.locator(".peer")).toHaveCount(0);
  const how = fig.getByText("¿Cómo se calcula el número de hijos por mujer?");
  await expect(fig.getByText("Para cada edad, de los 15 a los 49 años")).toBeHidden();
  await how.click();
  await expect(fig.getByText("Para cada edad, de los 15 a los 49 años")).toBeVisible();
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
  await expect(fig.getByRole("heading")).toHaveText("¿Por qué tener los hijos más tarde baja la cifra de cada año?"); // the explanation opens the figure
  await expect(fig.locator(".later-gap")).toHaveCount(1);
  await fig.getByRole("radio", { name: "1. La cifra" }).check();
  await expect(fig.locator(".later-gap, .later-band")).toHaveCount(0);
  await expect(page).toHaveURL(/paso=1/);
});

test("none or fewer: the split matches the headline and follows the years chosen", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#menos-o-ninguno-parte"), chart = fig.locator(".plot svg");
  await expect(fig.locator(".points li")).toHaveText(["Las que son madres tienen menos hijos: de 2,95 a 1,76.", "Hay más mujeres que no tienen ninguno: de 12 a 22 de cada 100."]);
  await expect(fig.locator(".step")).toHaveText("Las nacidas en 1980 tuvieron, de media, 1,23 hijos menos que las nacidas en 1940.");
  await expect(fig.locator(".inside")).toHaveText(["−1,00", "−0,23"]);
  await expect(chart).toHaveAttribute("aria-label", /menos hijos: −1,00 \(81\s%\)\. Hay más mujeres sin hijos: −0,23 \(19\s%\)/);
  const [from, to] = [fig.getByRole("combobox").nth(0), fig.getByRole("combobox").nth(1)];
  await from.selectOption("1960"); await to.selectOption("1965");
  await expect(fig.locator(".step")).toContainText("nacidas en 1965");
  await expect(page).toHaveURL(/de=1960/);
  await from.selectOption("1970"); // the second year has to stay after the first
  await expect(to).toHaveValue("1971");
  await from.selectOption("1907"); await to.selectOption("1940"); // smaller families, but also fewer women without children
  await expect(chart).toHaveAttribute("aria-label", /menos hijos: −0,17\. Hay menos mujeres sin hijos: \+0,29\./);
  await expect(fig).toContainText("Una parte sube la media y la otra la baja.");
});

test("still childless: the first and last birth years, the reader's, and ages with no data yet", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#sin-hijos-a-los-35"), chart = fig.getByRole("slider");
  await expect(fig.locator(".play, input[type=range]")).toHaveCount(0);
  await expect(chart).toHaveAttribute("aria-valuenow", "35");
  await expect(chart).toHaveAttribute("aria-valuetext", /^35 años\. Nacidas en 1990: 52 de cada 100\. Nacidas en 1960: 22 de cada 100\.$/);
  await birthYear(page).fill("1980");
  await expect(chart).toHaveAttribute("aria-valuetext", /1980 \(tu año\): 42/);
  await chart.focus(); await page.keyboard.press("End");
  await expect(chart).toHaveAttribute("aria-valuetext", /^45 años\. Nacidas en 1990: aún sin datos a esa edad\. Nacidas en 1960: 16 de cada 100\. Nacidas en 1980 \(tu año\): 24 de cada 100\.$/);
  await page.keyboard.press("ArrowLeft");
  await expect(chart).toHaveAttribute("aria-valuenow", "44");
  await expect(page).toHaveURL(/edad=44/);
  const b = (await chart.boundingBox())!; // a click near the left edge chooses one of the youngest ages
  await chart.click({ position: { x: 50, y: b.height / 2 } });
  await expect(chart).toHaveAttribute("aria-valuenow", /^2[0-1]$/);
});

test("education: three levels over seven groups of birth years", async ({ page }) => {
  await page.goto("./?y=1962");
  const fig = page.locator("#estudios"), chart = fig.locator(".plot svg");
  await expect(fig.locator(".level-dot")).toHaveCount(21);
  await expect(chart).toHaveAttribute("aria-label", /Estudios básicos, 89; Estudios medios, 6; Estudios superiores, 5/);
  await expect(chart).toContainText("1962 (tu año)");
  await expect(fig.getByText("Modelizado", { exact: true }).first()).toBeVisible();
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
  await expect(fig.locator(".plot text.label").first()).toHaveText("España"); // always on top, in bold
  await expect(chart).toHaveAttribute("aria-label", /^España: 1,33 → 1,09; /);
  await expect(fig.locator(".plot .name")).toHaveCount(15);
  await chart.scrollIntoViewIfNeeded();
  await chart.hover({ position: { x: 200, y: 30 + 60 + 15 } }); // the second country, under Spain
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

test("wanted and had: the three surveys, the changes between them, and the reasons folded below", async ({ page }) => {
  await page.goto("./");
  const fig = page.locator("#hijos-deseados"), chart = fig.locator(".plot svg").first();
  await expect(chart).toHaveAttribute("aria-label", /^1999\. Quieren: ninguno, 6; uno, 9; dos, 46; tres o más, 39; 2,40 de media\. Tienen: ninguno, 14; uno, 14; dos, 44; tres o más, 28; 1,99 de media\. Diferencia: 0,41\. 2018\..* 2025\..*1,98 de media\..*1,35 de media\. Diferencia: 0,63\.$/);
  await expect(chart.locator(".group")).toHaveCount(3);
  await expect(chart.locator(".group .size")).toHaveCount(24); // four sizes, wanted and had, in three surveys
  await fig.getByRole("radio", { name: "Cambio desde la anterior" }).check();
  await expect(page).toHaveURL(/deseo=cambios/);
  await expect(chart).toHaveAttribute("aria-label", /^De 1999 a 2018\. Quieren: ninguno, \+2; uno, \+5; dos, \+5; tres o más, −12; −0,34 de media\. Tienen: ninguno, \+9; uno, \+8; dos, \+0,4; tres o más, −18; −0,56 de media\. Diferencia: \+0,22\. De 2018 a 2025\./);
  await expect(chart.locator(".group")).toHaveCount(2);
  // Nothing sticks out of the chart, and the thin blocks' numbers don't touch each other.
  const frame = (await chart.boundingBox())!, texts = await chart.locator("text").evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((b) => [b.left, b.right]));
  for (const [left, right] of texts) { expect(left).toBeGreaterThan(frame.x - 2); expect(right).toBeLessThan(frame.x + frame.width + 2); }
  const names = async () => { const r = await chart.locator(".group .name").evaluateAll((l) => l.map((e) => e.getBoundingClientRect()).map((b) => [b.left, b.right])); r.forEach(([left], i) => { if (i) expect(left, "Quieren and Tienen apart").toBeGreaterThan(r[i - 1][1] + 2); }); };
  await names();
  await fig.getByRole("radio", { name: "Cada encuesta" }).check(); await names();
  await fig.getByRole("radio", { name: "Cambio desde la anterior" }).check();
  await about(fig.locator(".chart-menu").first());
  await expect(fig.locator("tbody tr").first()).toHaveText("De 1999 a 2018Quieren+1,6+5,1+5,2−11,9−0,34Modelizado");
  const reasons = fig.locator("details svg.chart-svg");
  await expect(reasons).toBeHidden();
  await fig.getByText("¿Por qué tienen menos hijos de los que querían?").click();
  await expect(reasons).toBeVisible();
  await expect(reasons).toHaveAttribute("aria-label", /^Salud y edad: 31, 2025; 30, 2018\. Trabajo y conciliación: 30, 2025; 28, 2018/);
});

test("the card: an example first, then the reader's year, and what isn't known", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("#tu-anio h2")).toHaveClass("vh"); // the card's title is enough
  const fig = page.locator("#tu-ficha"), card = fig.locator("svg.card"), box = fig.getByLabel("¿En qué año naciste?");
  await expect(card).toHaveAttribute("aria-label", /^1990\. 1,36 hijos por mujer\. 401\.425 nacimientos.*a los 35 años: 48 con hijos, 52 sin hijos; hijos por mujer, 0,78\. Nacidas en 1960: 22 sin hijos; 1,54\.$/);
  await expect(card).toContainText("Por ejemplo");
  await box.fill("1940");
  await expect(birthYear(page)).toHaveValue("1940");
  await expect(card).toContainText("Tu año");
  await expect(card).toHaveAttribute("aria-label", /al final de su etapa fértil: 49 tres o más, 29 dos, 10 uno, 12 ninguno; hijos por mujer, 2,61\. Nacidas en 1980: 22 sin hijos/);
  await expect(card.locator("g > .page")).toHaveCount(104); // a hundred women and the key
  await box.fill("2008");
  await expect(card).toContainText("Aún es pronto para contar sus hijos");
  await expect(card.locator(".page.blank")).toHaveCount(100);
  await box.fill("1915");
  await expect(card).toContainText("sin dato");
  // Nothing sticks out of the card's frame, whatever the year.
  for (const y of ["1915", "1940", "1967", "1985", "2005", "2010"]) {
    await box.fill(y);
    await expect(card.locator(".card-year")).toHaveText(y);
    expect(await card.evaluate((svg) => { const f = svg.querySelector(".card-line")!.getBoundingClientRect(); return [...svg.querySelectorAll("text")].filter((e) => { const b = e.getBoundingClientRect(); return b.left < f.left || b.right > f.right + 1; }).map((e) => e.textContent); }), y).toEqual([]);
  }
});

test("methodology: reached from the article and back, in both languages, with its tables filled in", async ({ page }) => {
  const errs = errors(page);
  await page.goto("./?y=1962");
  await page.locator("#lo-que-no-sabemos").getByRole("link").click();
  await expect(page).toHaveURL(/\/metodologia\/\?y=1962$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Metodología y fuentes");
  await expect(page.locator(".methods-head .back")).toHaveAttribute("href", "/los-ninios-pa-cuando/?y=1962"); // without scrolling to the end
  await expect(page.locator("#al-final table").first().locator("tbody tr")).toHaveText(["1907–1945Censo de 1991Observado", "1946–1966Censo de 2011Observado", "1967–1969Encuesta de 2018, ajustadaModelizado", "1970–1973Encuestas de 2018 y 2025, ajustadasModelizado", "1974–1980Encuesta de 2025, ajustadaModelizado"]);
  await expect(page.locator("#al-final table").nth(1).locator("tbody tr")).toHaveCount(14);
  await expect(page.locator("#comprobaciones tbody tr")).toHaveCount(5);
  await expect(page.locator(".files li")).toHaveCount(7);
  expect(await page.locator("body").innerText()).not.toMatch(/[{}[\]]|undefined|NaN/);
  await page.locator(".contents").getByRole("link", { name: "Fuentes" }).click();
  await page.getByRole("link", { name: "EN, English" }).click();
  await expect(page).toHaveURL(/\/en\/methodology\/\?y=1962#fuentes$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Methodology and sources");
  await page.getByRole("button", { name: "Chapters" }).click();
  await expect(page.locator("#chapters a[aria-current]")).toHaveText("Methodology");
  await page.locator("#chapters").getByRole("link", { name: "Who and where" }).click();
  await expect(page).toHaveURL(/\/en\/\?y=1962#quienes-y-donde$/);
  expect(errs).toEqual([]);
});

test("the menu opens, marks the current chapter, goes to another and closes", async ({ page }) => {
  await page.goto("./#comunidades");
  const button = page.getByRole("button", { name: "Capítulos" }), list = page.locator("#chapters");
  await expect(list).toBeHidden();
  await button.click();
  await expect(button).toHaveAttribute("aria-expanded", "true");
  await expect(list.getByRole("link")).toHaveCount(7); // six chapters and the methodology
  await expect(list.locator("a[aria-current]")).toHaveText("Quiénes y dónde");
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden(); await expect(button).toBeFocused();
  await button.click(); await list.getByRole("link", { name: "Tu año" }).click();
  await expect(list).toBeHidden();
  await expect(page).toHaveURL(/#tu-anio/);
  await expect(page.locator("#tu-anio")).toBeInViewport();
});

test("every figure can be saved as an image and as data", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".chart-menu")).toHaveCount(13);
  await page.locator("#hijos-deseados summary").click(); // the reasons are folded
  for (const menu of await page.locator(".chart-menu").all()) {
    const png = page.waitForEvent("download"); await choose(menu, "Descargar PNG");
    expect(readFileSync(await (await png).path()).length).toBeGreaterThan(30_000);
    const csv = page.waitForEvent("download"); await choose(menu, "Descargar CSV");
    expect(readFileSync(await (await csv).path(), "utf8")).not.toMatch(/undefined|NaN/);
    await about(menu);
    await expect(menu.locator(".source").first()).toContainText("Fuente: ");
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
  await page.goto("./?nacidas=1973");
  const menu = page.locator("#cien-mujeres .chart-menu");
  const csv = page.waitForEvent("download"); await choose(menu, "Descargar CSV");
  const text = readFileSync(await (await csv).path(), "utf8");
  expect(text.trim().split("\r\n")).toHaveLength(f05.year.length + 1);
  expect(text).toMatch(/1973,.*Modelizado/);
  const png = page.waitForEvent("download"); await choose(menu, "Descargar PNG");
  expect(readFileSync(await (await png).path()).length).toBeGreaterThan(30_000);
  await expect(menu.locator(".about")).toBeHidden();
  await about(menu);
  await expect(menu.locator(".about")).toContainText("¿Por qué hay años modelizados?");
  await expect(menu.locator("tbody tr")).toHaveCount(f05.year.length);
});

test("share: four choices, the image to the system's menu, and the link copied where there isn't one", async ({ page }) => {
  await page.addInitScript(() => {
    const w = window as unknown as { sent?: ShareData; copied?: string; menu: boolean };
    w.menu = true;
    Object.defineProperty(navigator, "canShare", { value: () => w.menu });
    Object.defineProperty(navigator, "share", { value: async (d: ShareData) => { w.sent = d; } });
    Object.defineProperty(navigator, "clipboard", { value: { writeText: async (s: string) => { w.copied = s; } } });
  });
  await page.goto("./?hijo=2");
  const menu = page.locator("#edad .chart-menu"), button = menu.getByRole("button", { name: "Compartir" }).first(), list = menu.locator(".share ul");
  await expect(list).toBeHidden();
  await button.click();
  await expect(list.getByRole("button")).toHaveText(["Compartir", "Descargar PNG", "Descargar CSV", "Copiar enlace"]);
  await expect(list).toBeInViewport({ ratio: 1 });
  await page.keyboard.press("Escape");
  await expect(list).toBeHidden(); await expect(button).toBeFocused();
  await choose(menu, "Compartir");
  await expect(list).toBeHidden();
  await expect.poll(() => page.evaluate(() => (window as unknown as { sent?: ShareData }).sent?.files?.[0].size ?? 0)).toBeGreaterThan(30_000);
  await page.evaluate(() => { (window as unknown as { menu: boolean }).menu = false; });
  for (const name of ["Compartir", "Copiar enlace"]) {
    await page.evaluate(() => { (window as unknown as { copied?: string }).copied = ""; });
    await choose(menu, name);
    await expect(menu.getByRole("status")).toHaveText("Enlace copiado");
    expect(await page.evaluate(() => (window as unknown as { copied?: string }).copied)).toBe("https://danielalmazan.com/los-ninios-pa-cuando/?hijo=2#edad");
  }
});

test("playing the 100 women brings the year, the pages and the counts on screen together", async ({ page }) => {
  for (const path of ["./", "./en/?y=1962"]) {
    await page.goto(path);
    const fig = page.locator("#cien-mujeres"), play = fig.locator(".play");
    await play.evaluate((e) => e.scrollIntoView({ block: "end" })); // the pages are still below
    await play.click();
    await expect(async () => {
      const bar = (await page.locator(".topbar").boundingBox())!, height = page.viewportSize()!.height;
      for (const part of [".pick", ".pages", ".tally"]) {
        const b = (await fig.locator(part).boundingBox())!;
        expect(b.y, `${path} ${part}`).toBeGreaterThanOrEqual(bar.height - 1);
        expect(b.y + b.height, `${path} ${part}`).toBeLessThanOrEqual(height);
      }
    }).toPass({ timeout: 4000 });
    await expect(play).toHaveAttribute("aria-label", path === "./" ? "Parar" : "Stop"); // still playing
  }
});

test("every control shares a row with its name", async ({ page }) => {
  for (const path of ["./", "./en/?y=1962", "./?ver=nacimientos&y=1985", "./en/?ver=paises"]) {
    await page.goto(path);
    await expect(page.locator(".chart-menu")).toHaveCount(13); // every figure has its data
    const rows = await page.evaluate(() => [".choice", ".controls", ".pair", ".hundred .pick", ".axis-row", ...(innerWidth < 600 ? [".born"] : [])].flatMap((sel) => [...document.querySelectorAll(sel)].map((row) => {
      const parts = [...row.querySelectorAll(".choice-name, .options, .select, .select select, .year, .play, input[type=range], .jump, .axis-title, .born label, .born input")].map((e) => e.getBoundingClientRect()).filter((r) => r.width);
      return { row: `${sel} ${row.textContent!.slice(0, 40)}`, parts: parts.length, one: Math.max(...parts.map((r) => r.top)) < Math.min(...parts.map((r) => r.bottom)), right: Math.max(...parts.map((r) => r.right)) <= innerWidth - 15 };
    })));
    expect(rows.length).toBeGreaterThan(10);
    expect(rows.filter((r) => r.parts < 2 || !r.one || !r.right), path).toEqual([]);
  }
});

test("no control is left alone on a second line", async ({ page }) => {
  for (const path of ["./?y=1962", "./en/?y=1962"]) {
    await page.goto(path);
    await expect(page.locator(".pages .page")).toHaveCount(100);
    for (const row of [".explains", ".options label", ".buttons > button", ".chart-row > *"]) {
      const tops = await page.evaluate((sel) => {
        const group = sel.split(/ > | /)[0];
        return [...document.querySelectorAll(group)].map((g) => new Set([...(sel === group ? g.querySelectorAll(":scope > span:not(.vh)") : document.querySelectorAll(sel))]
          .filter((e) => g.contains(e)).map((e) => { const r = e.getBoundingClientRect(); return Math.round((r.top + r.bottom) / 2); })).size);
      }, row);
      expect(Math.max(...tops), `${path} ${row}`).toBe(1);
    }
  }
});

const PAGES = [["./", "ES"], ["./en/", "EN"], ["./metodologia/", "ES methodology"], ["./en/methodology/", "EN methodology"]] as const;
for (const [path, name] of PAGES) for (const scheme of ["light", "dark"] as const) {
  test(`${name} ${scheme}: no overflow and no serious accessibility problems`, async ({ page }) => {
    await page.addInitScript((s) => localStorage.setItem("los-ninos-tema", s), scheme);
    await page.goto(`${path}?y=1962&nacidas=1973`);
    if (name.includes("methodology")) await expect(page.locator("#al-final table")).toHaveCount(3);
    else await expect(page.locator(".pages .page")).toHaveCount(100);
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
