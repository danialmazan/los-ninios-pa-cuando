import { REGIONS, useFigure, type F09, type Origin } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot, YAxis, band, clamp, halfWidth, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Waiting } from "./figure";

const ID = "nacidas-en-el-extranjero", TOP_COUNTRIES = 15;
const VIEWS = ["hijos", "paises", "nacimientos"] as const;
type View = (typeof VIEWS)[number];
const parseView = (v: string) => ((VIEWS as readonly string[]).includes(v) ? (v as View) : null);
/** Regions in the URL (?origen=africa), the same in both languages. */
const ORIGIN: Record<Origin, string> = { abroad: "todas", africa: "africa", south_america: "sudamerica", central_america: "centroamerica", north_america: "norteamerica", asia: "asia", europe: "europa" };
const parseOrigin = (v: string) => (Object.values(ORIGIN).includes(v) ? v : null);
const parseAll = (v: string) => (v === "todos" ? v : null);

/** F09: what women born abroad add to the national figure, by country, and their part of births. */
export function BornAbroad() {
  const t = useT().f09;
  const { data, failed } = useFigure<F09>("f09");
  return (
    <article className="figure" id={ID} data-chart="f09">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F09 }) {
  const all = useT(), t = all.f09, lang = useLang();
  const [view, setView] = useParam<View>("ver", "hijos", parseView);
  const [param, setParam] = useParam<string>("origen", ORIGIN.abroad, parseOrigin);
  const [many, setMany] = useParam<string>("paises", "15", parseAll);
  const origin = REGIONS.find((r) => ORIGIN[r] === param)!;
  const { countries: c } = data, end = data.year.length - 1, year = data.year[end];
  const name = (iso: string) => countryName(iso, lang);
  const picked = c.iso.map((_, i) => i).slice(0, many === "todos" ? undefined : TOP_COUNTRIES).sort((a, b) => c.to[b] - c.to[a]);
  const window = ([a, b]: [number, number]) => `${a}–${b}`;
  const two = (v: number | null) => (v == null ? all.noData : num(v, lang, 2));

  const views = {
    hijos: {
      axis: t.axis.hijos, file: "origen",
      csv: () => [t.csv.hijos, ...data.year.flatMap((y, i) => [[y, t.national, data.all[i]], [y, t.spain, data.spain[i]], ...REGIONS.map((r) => [y, t.bornIn(t.origins[r]), data.tfr[r][i]])])],
      table: () => [[all.year, t.bornIn(t.origins[origin]), t.national, t.spain], ...data.year.map((y, i) => [String(y), two(data.tfr[origin][i]), two(data.all[i]), two(data.spain[i])])],
      legend: [{ label: t.bornIn(t.origins[origin]), color: "var(--abroad)" }, { label: t.national, color: "var(--ink)" }, { label: t.spain, color: "var(--muted)" }],
    },
    paises: {
      axis: t.axis.paises(window(c.latest)), file: "paises",
      csv: () => [t.csv.paises, ...c.iso.map((iso, i) => [name(iso), window(c.before), c.from[i], window(c.latest), c.to[i], c.births[i]])],
      table: () => [[t.country, window(c.before), window(c.latest)], ...picked.map((i) => [name(c.iso[i]), two(c.from[i]), two(c.to[i])])],
      legend: [{ label: window(c.before), color: "var(--muted)" }, { label: window(c.latest), color: "var(--abroad)" }],
    },
    nacimientos: {
      axis: t.axis.nacimientos, file: "nacimientos-madre",
      csv: () => [t.csv.nacimientos, ...data.births.year.map((y, i) => [y, data.births.abroad[i], data.births.foreign[i]])],
      table: () => [[all.year, t.abroadMother, t.foreignMother], ...data.births.year.map((y, i) => [String(y), data.births.abroad[i], data.births.foreign[i]])],
      legend: [{ label: t.abroadMother, color: "var(--abroad)" }, { label: t.foreignMother, color: "var(--muted)" }],
    },
  }[view];
  const note = { hijos: t.notes.hijos, paises: t.notes.paises, nacimientos: t.notes.nacimientos }[view];
  const tier = view === "hijos" ? `${all.tier.component}. ` : "";
  return (
    <>
      <Choice label={all.f01.viewLabel} value={view} options={VIEWS.map((v) => ({ id: v, label: t.views[v] }))} onChange={setView} />
      {view === "hijos" && (
        <ul className="split readout">
          <li className="abroad"><i aria-hidden="true" /><span><label className="select inline"><span>{t.bornLabel}</span>
            <select value={param} onChange={(e) => setParam(e.target.value)}>{REGIONS.map((r) => <option key={r} value={ORIGIN[r]}>{t.origins[r]}</option>)}</select></label></span><b>{two(data.tfr[origin][end])}</b></li>
          <li className="national"><i aria-hidden="true" /><span>{t.national}</span><b>{two(data.all[end])}</b></li>
          <li className="base"><i aria-hidden="true" /><span>{t.spain}</span><b>{two(data.spain[end])}</b></li>
        </ul>
      )}
      {view === "paises" && <Choice label={t.countriesLabel} value={many} options={[{ id: "15", label: t.topCountries(TOP_COUNTRIES) }, { id: "todos", label: t.allCountries(c.iso.length) }]} onChange={setMany} />}
      {view === "nacimientos" && (
        <ul className="split readout">
          <li className="abroad"><i aria-hidden="true" /><span>{t.abroadMother}</span><b>{pct(data.births.abroad[data.births.abroad.length - 1]!, lang)}</b></li>
          <li className="base"><i aria-hidden="true" /><span>{t.foreignMother}</span><b>{pct(data.births.foreign[data.births.foreign.length - 1], lang)}</b></li>
        </ul>
      )}
      <p className="axis-title">{views.axis}</p>
      {view === "hijos" && <Lines data={data} origin={origin} />}
      {view === "paises" && <Countries data={data} picked={picked} name={name} />}
      {view === "nacimientos" && <Births data={data} />}
      {view === "hijos" && <>
        <ul className="keys"><li><svg viewBox="0 0 20 14" aria-hidden="true"><rect className="abroad-band" width="20" height="14" /></svg>{t.bandKey}</li></ul>
        <dl className="facts">
          <div><dt>{t.adds(two(data.contribution[0]))}</dt><dd>{two(data.contribution[end])}</dd></div>
          <div><dt>{t.share(year, pct(data.births.abroad[data.births.year.indexOf(2007)]!, lang))}</dt><dd>{pct(data.births.abroad[data.births.abroad.length - 1]!, lang)}</dd></div>
        </dl>
        <p className="note"><strong>{t.scenarioLabel}.</strong> {t.scenario(year, two(data.spain[end]), two(data.all[end]))}</p>
      </>}
      {view === "paises" && <ul className="keys">
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><circle className="dot before" cx="10" cy="7" r="5" /></svg>{window(c.before)}</li>
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><circle className="dot abroad" cx="10" cy="7" r="5.5" /></svg>{window(c.latest)}</li>
      </ul>}
      <p className="source"><strong>{tier}{all.kind.observed}.</strong> {note} {t.padron} {all.source}: {t.source}</p>
      <ChartMenu file={views.file} csv={views.csv} table={views.table}
        meta={{ title: fill(t.title, lang), subtitle: views.axis, source: `${tier}${all.kind.observed}. ${all.source}: ${t.source}`, section: ID, legend: views.legend }} />
    </>
  );
}

/** Country names come from the browser, in the page's language. */
export function countryName(iso: string, lang: string): string {
  try { return new Intl.DisplayNames([lang], { type: "region" }).of(iso) ?? iso; } catch { return iso; }
}

const LEFT = 34, RIGHT = 20, TOP = 18, BOTTOM = 34;

function Lines({ data, origin }: { data: F09; origin: Origin }) {
  const t = useT().f09, lang = useLang();
  const { year, all, spain, contribution } = data, line = data.tfr[origin], n = year.length - 1;
  const values = [...line, ...all, ...spain], step = Math.max(...values) - Math.min(...values) > 1.5 ? .5 : .2;
  const lo = Math.floor((Math.min(...values) - .04) / step) * step, hi = Math.ceil((Math.max(...values) + .04) / step) * step;
  const ticks = Array.from({ length: Math.round((hi - lo) / step) + 1 }, (_, i) => lo + i * step);
  const X = (i: number, W: number) => LEFT + 4 + (i / n) * (W - LEFT - RIGHT - 4);
  const two = (v: number) => num(v, lang, 2), who = t.bornIn(t.origins[origin]);
  const most = contribution.indexOf(Math.max(...contribution));
  return (
    <Plot heights={[320, 400]} label={`${who}: ${two(line[0])} → ${two(line[n])}; ${t.national}: ${two(all[0])} → ${two(all[n])}; ${t.spain}: ${two(spain[0])} → ${two(spain[n])}. ${year[0]}–${year[n]}.`}
      at={(x, W) => { const i = Math.round(((x - LEFT - 4) / (W - LEFT - RIGHT - 4)) * n); return i >= 0 && i <= n ? i : null; }}
      tip={(i, W) => ({ x: X(i, W), content: <><b>{year[i]}</b><span>{who}: {two(line[i])}</span><span>{t.national}: {two(all[i])}</span><span>{t.spain}: {two(spain[i])}</span></> })}>
      {(W, H, hover) => {
        const Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - (v - lo) / (hi - lo)), x = (i: number) => X(i, W), xs = year.map((_, i) => x(i));
        const high = line[0] >= all[0], side = (i: number) => (i ? high : line[1] < line[0]) ? -11 : 21; // the first label goes where the line doesn't
        return <>
          <YAxis ticks={ticks} y={Y} left={LEFT} width={W} format={(v) => num(v, lang, 1)} />
          <path className="abroad-band" d={band(xs, all.map(Y), spain.map(Y))} />
          <path className="compare" d={path(spain.map((v, i) => [x(i), Y(v)]))} />
          <path className="current national" d={path(all.map((v, i) => [x(i), Y(v)]))} />
          <path className="current abroad-line" d={path(line.map((v, i) => [x(i), Y(v)]))} />
          {year.filter((y) => y % 5 === 0).map((y) => <text key={y} className="tick" x={x(y - year[0])} y={H - 8} textAnchor="middle">{y}</text>)}
          {origin === "abroad" && [most, n].map((i) => <text key={i} className="label quiet halo" x={Math.min(x(i), W - 18)} y={Y(spain[i]) + 22} textAnchor="middle">+{two(contribution[i])}</text>)}
          {[0, n].map((i) => <g key={i}><circle className="dot abroad" cx={x(i)} cy={Y(line[i])} r="5" /><text className="label halo" x={clamp(x(i), LEFT + 18, W - 16)} y={Y(line[i]) + side(i)} textAnchor="middle">{two(line[i])}</text></g>)}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}

function Countries({ data, picked, name }: { data: F09; picked: number[]; name: (iso: string) => string }) {
  const t = useT().f09, lang = useLang(), c = data.countries;
  const row = 30, top = 30, H = top + row * picked.length + 30, two = (v: number) => num(v, lang, 2);
  const max = Math.max(...picked.flatMap((i) => [c.to[i], c.from[i] ?? 0])) + .15, spain = `${t.spain}: ${two(c.spain)}`;
  return (
    <Plot heights={[H, H]} label={`${picked.map((i) => `${name(c.iso[i])}: ${c.from[i] == null ? "" : `${two(c.from[i]!)} → `}${two(c.to[i])}`).join("; ")}. ${t.spain}: ${two(c.spain)}.`}>
      {(W) => {
        const left = W < 560 ? 138 : 204, X = (v: number) => left + (v / max) * (W - left - 14), bottom = top + row * picked.length;
        return <>
          {Array.from({ length: Math.floor(max) + 1 }, (_, v) => <g key={v}><path className="grid" d={`M${X(v)} ${top - 4}V${bottom}`} /><text className="tick" x={X(v)} y={bottom + 18} textAnchor="middle">{v}</text></g>)}
          <path className="ref" d={`M${X(c.spain)} ${top - 8}V${bottom}`} />
          <text className="label quiet" x={Math.min(X(c.spain) - 4, W - 2 * halfWidth(spain))} y={top - 15}>{spain}</text>
          {picked.map((i, k) => {
            const y = top + k * row + row / 2, from = c.from[i], to = c.to[i];
            return (
              <g key={c.iso[i]}>
                <text className="name" x={left - 46} y={y + 5} textAnchor="end">{(W < 560 && t.short[c.iso[i]]) || name(c.iso[i])}</text>
                <text className="label" x={left - 6} y={y + 5} textAnchor="end">{two(to)}</text>
                {from != null && <><path className="change abroad" d={`M${X(from)} ${y}H${X(to)}`} /><circle className="dot before" cx={X(from)} cy={y} r="4.5" /></>}
                <circle className="dot abroad" cx={X(to)} cy={y} r="6" />
              </g>
            );
          })}
        </>;
      }}
    </Plot>
  );
}
function Births({ data }: { data: F09 }) {
  const t = useT().f09, lang = useLang(), { year, abroad, foreign } = data.births, n = year.length - 1;
  const X = (i: number, W: number) => LEFT + 4 + (i / n) * (W - LEFT - RIGHT - 4), from = abroad.findIndex((v) => v != null);
  const p = (v: number) => pct(v, lang);
  return (
    <Plot heights={[300, 380]} label={`${t.abroadMother}: ${p(abroad[from]!)}, ${year[from]}; ${p(abroad[n]!)}, ${year[n]}. ${t.foreignMother}: ${p(foreign[0])}, ${year[0]}; ${p(foreign[n])}, ${year[n]}.`}
      at={(x, W) => { const i = Math.round(((x - LEFT - 4) / (W - LEFT - RIGHT - 4)) * n); return i >= 0 && i <= n ? i : null; }}
      tip={(i, W) => ({ x: X(i, W), content: <><b>{year[i]}</b>{abroad[i] != null && <span>{t.abroadMother}: {p(abroad[i]!)}</span>}<span>{t.foreignMother}: {p(foreign[i])}</span></> })}>
      {(W, H, hover) => {
        const Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / 40), x = (i: number) => X(i, W);
        return <>
          <YAxis ticks={[0, 10, 20, 30, 40]} y={Y} left={LEFT} width={W} />
          <path className="compare" d={path(foreign.map((v, i) => [x(i), Y(v)]))} />
          <path className="current abroad-line" d={path(abroad.slice(from).map((v, i) => [x(i + from), Y(v!)]))} />
          <path className="zero" d={`M${LEFT} ${Y(0)}H${W}`} />
          {year.filter((y) => y % (W < 560 ? 10 : 5) === 0).map((y) => <text key={y} className="tick" x={x(y - year[0])} y={H - 8} textAnchor="middle">{y}</text>)}
          {[from, n].map((i) => <g key={i}><circle className="dot abroad" cx={x(i)} cy={Y(abroad[i]!)} r="5" /><text className="label halo" x={i === n ? W - 22 : x(i) - 10} y={Y(abroad[i]!) + (i === n ? -11 : 0)} textAnchor={i === n ? "middle" : "end"}>{p(abroad[i]!)}</text></g>)}
          {[0, n].map((i) => <g key={i}><circle className="dot base-dot" cx={x(i)} cy={Y(foreign[i])} r="4.5" /><text className="label quiet halo" x={clamp(x(i), LEFT + 22, W - 22)} y={Y(foreign[i]) + (i ? 22 : -14)} textAnchor="middle">{p(foreign[i])}</text></g>)}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}
