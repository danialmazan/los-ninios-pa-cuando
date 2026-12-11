import { REGIONS, useFigure, type F09, type Origin } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot, YAxis, band, clamp, halfWidth, path, wrap } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Select, Waiting } from "./figure";

const ID = "nacidas-en-el-extranjero", TOP_COUNTRIES = 15;
const VIEWS = ["hijos", "paises", "nacimientos"] as const;
type View = (typeof VIEWS)[number];
const parseView = (v: string) => ((VIEWS as readonly string[]).includes(v) ? (v as View) : null);
/** Regions in the URL (?origen=africa), the same in both languages. */
const ORIGIN: Record<Origin, string> = { abroad: "todas", africa: "africa", south_america: "sudamerica", central_america: "centroamerica", north_america: "norteamerica", asia: "asia", europe: "europa" };
const parseOrigin = (v: string) => (Object.values(ORIGIN).includes(v) ? v : null);
const parseAll = (v: string) => (v === "todos" ? v : null);
/** Births by the mother's birthplace or nationality, as a percentage or a number. */
const BY = ["lugar", "nacionalidad"] as const, AS = ["pct", "num"] as const;
type By = (typeof BY)[number];
type As = (typeof AS)[number];
const parseBy = (v: string) => ((BY as readonly string[]).includes(v) ? (v as By) : null), parseAs = (v: string) => ((AS as readonly string[]).includes(v) ? (v as As) : null);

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
  const [by, setBy] = useParam<By>("madre", "lugar", parseBy);
  const [as, setAs] = useParam<As>("medida", "pct", parseAs);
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
      legend: [{ label: t.bornIn(t.origins[origin]), color: "var(--abroad)" }, { label: t.national, color: "var(--ink)" }, { label: t.spain, color: "var(--spain)" }],
    },
    paises: {
      axis: t.axis.paises(window(c.latest)), file: "paises",
      csv: () => [t.csv.paises, ...c.iso.map((iso, i) => [name(iso), window(c.before), c.from[i], window(c.latest), c.to[i], c.births[i]])],
      table: () => [[t.country, window(c.before), window(c.latest)], ...picked.map((i) => [name(c.iso[i]), two(c.from[i]), two(c.to[i])])],
      legend: [{ label: window(c.before), color: "var(--muted)" }, { label: window(c.latest), color: "var(--abroad)" }],
    },
    nacimientos: {
      axis: t.axis.nacimientos[as], file: "nacimientos-madre",
      csv: () => [t.csv.nacimientos, ...data.births.year.map((y, i) => [y, data.births.total[i], data.births.abroad[i], data.births.foreign[i], data.births.abroad_births[i], data.births.foreign_births[i]])],
      table: () => [[all.year, t.total, ...BY.map((b) => `${t.mother[b][0]} (%)`)], ...data.births.year.map((y, i) => [String(y), data.births.total[i], data.births.abroad[i], data.births.foreign[i]])],
      legend: undefined, // both areas carry their names
    },
  }[view];
  const note = { hijos: t.notes.hijos, paises: t.notes.paises, nacimientos: t.notes.nacimientos }[view];
  const tier = view === "hijos" ? `${all.tier.component}. ` : "";
  return (
    <>
      <Choice label={all.show} value={view} options={VIEWS.map((v) => ({ id: v, label: t.views[v] }))} onChange={setView} />
      {view === "hijos" && <div className="pair"><Select label={t.bornLabel} value={param} options={REGIONS.map((r) => ({ id: ORIGIN[r], label: t.origins[r] }))} onChange={setParam} /></div>}
      {view === "paises" && <Choice label={t.countriesLabel} value={many} options={[{ id: "15", label: t.topCountries(TOP_COUNTRIES) }, { id: "todos", label: t.allCountries(c.iso.length) }]} onChange={setMany} />}
      {view === "nacimientos" && <div className="toggles">
        <Choice label={t.byLabel} value={by} options={BY.map((id) => ({ id, label: t.by[id] }))} onChange={setBy} />
        <Choice label={t.asLabel} value={as} options={AS.map((id) => ({ id, label: t.as[id] }))} onChange={setAs} />
      </div>}
      <p className="axis-title">{views.axis}</p>
      {view === "hijos" && <Lines data={data} origin={origin} />}
      {view === "paises" && <Countries data={data} picked={picked} name={name} />}
      {view === "nacimientos" && <Births data={data} by={by} as={as} />}
      {view === "hijos" && <>
        <ul className="keys"><li><svg viewBox="0 0 20 14" aria-hidden="true"><rect className="abroad-band" width="20" height="14" /></svg>{t.bandKey}</li></ul>
        <dl className="facts">
          <div><dt>{t.adds(two(data.contribution[0]))}</dt><dd>{two(data.contribution[end])}</dd></div>
          <div><dt>{t.share(year, pct(data.births.abroad[data.births.year.indexOf(2007)]!, lang))}</dt><dd>{pct(data.births.abroad[data.births.abroad.length - 1]!, lang)}</dd></div>
        </dl>
        <p className="note"><strong>{t.scenarioLabel}.</strong> {t.scenario(year, two(data.spain[end]), two(data.all[end]))}</p>
      </>}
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
        const high = line[0] >= all[0], up = (i: number) => (i ? high : line[1] < line[0]); // the first label goes where the line doesn't
        // A label above or below a line, clear of every point of it that the label spans.
        const clear = (line: number[], cx: number, text: string, up: boolean) => {
          const ys = line.map(Y).filter((_, i) => Math.abs(x(i) - cx) <= halfWidth(text, 8.4) + 6);
          return up ? Math.min(...ys) - 10 : Math.max(...ys) + 21;
        };
        // Each name by its own line: the chosen group on the outside, the two national ones where the group leaves room.
        const a = x(year.indexOf(2012)), b = x(year.indexOf(2016)), above = line[5] >= all[5], whole = t.national + "00";
        const top = clear(all, a, whole, true), foot = clear(spain, a, t.spain + "00", false);
        const national = above && clear(line, a, whole, false) > top ? foot + 20 : top;
        const names = [
          { text: t.national, x: a, y: national, color: "var(--ink)" },
          { text: t.spain, x: a, y: !above && clear(line, a, t.spain, true) < foot ? top - 20 : foot, color: "var(--spain)" },
          { text: who, x: clamp(b, LEFT + halfWidth(who, 8.6), W - halfWidth(who, 8.6)), y: clamp(clear(line, b, who, above), 12, H - BOTTOM - 6), color: "var(--abroad)" },
        ];
        const value = (v: string, s: number[], i: number, up: boolean) => { const cx = clamp(x(i), LEFT + 18, W - 18); return { x: cx, y: clear(s, cx, v, up) }; };
        return <>
          <YAxis ticks={ticks} y={Y} left={LEFT} width={W} format={(v) => num(v, lang, 1)} />
          <path className="abroad-band" d={band(xs, all.map(Y), spain.map(Y))} />
          <path className="current spain-line" d={path(spain.map((v, i) => [x(i), Y(v)]))} />
          <path className="current national" d={path(all.map((v, i) => [x(i), Y(v)]))} />
          <path className="current abroad-line" d={path(line.map((v, i) => [x(i), Y(v)]))} />
          {year.filter((y) => y % 5 === 0).map((y) => <text key={y} className="tick" x={x(y - year[0])} y={H - 8} textAnchor="middle">{y}</text>)}
          {origin === "abroad" && [most, n].map((i) => { const v = `+${two(contribution[i])}`; return <text key={i} className="label quiet halo" {...value(v, spain, i, false)} textAnchor="middle">{v}</text>; })}
          {[0, n].map((i) => <g key={i}><circle className="dot abroad" cx={x(i)} cy={Y(line[i])} r="5" /><text className="label halo" {...value(two(line[i]), line, i, up(i))} textAnchor="middle">{two(line[i])}</text></g>)}
          {names.map((m) => <text key={m.text} className="label halo" x={m.x} y={m.y} textAnchor="middle"><tspan style={{ fill: m.color }}>● </tspan>{m.text}</text>)}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}

function Countries({ data, picked, name }: { data: F09; picked: number[]; name: (iso: string) => string }) {
  const t = useT().f09, all = useT(), lang = useLang(), c = data.countries;
  const row = 30, top = 52, H = top + row * picked.length + 30, two = (v: number | null) => (v == null ? all.noData : num(v, lang, 2));
  const max = Math.max(...picked.flatMap((i) => [c.to[i], c.from[i] ?? 0])) + .15, spain = `${t.spain}: ${two(c.spain)}`;
  const window = ([a, b]: [number, number]) => `${a}–${b}`;
  const left = (W: number) => (W < 560 ? 104 : 190), X = (v: number, W: number) => left(W) + (v / max) * (W - left(W) - 14);
  const mid = (k: number) => top + k * row + row / 2, both = picked.findIndex((i) => c.from[i] != null); // the first row with both years is the key
  return (
    <Plot heights={[H, H]} label={`${picked.map((i) => `${name(c.iso[i])}: ${c.from[i] == null ? "" : `${two(c.from[i])} → `}${two(c.to[i])}`).join("; ")}. ${t.spain}: ${two(c.spain)}.`}
      at={(_, __, y) => { const k = Math.floor((y - top) / row); return k >= 0 && k < picked.length ? k : null; }}
      tip={(k, W) => { const i = picked[k], from = c.from[i]; return { x: (X(c.to[i], W) + X(from ?? c.to[i], W)) / 2, y: mid(k) - 4, content: <>
        <b>{name(c.iso[i])}</b><span>{window(c.before)}: {two(from)}</span><span>{window(c.latest)}: {two(c.to[i])}</span></> }; }}>
      {(W, _, hover) => {
        const x = (v: number) => X(v, W), bottom = top + row * picked.length;
        // The two periods are named over the first row that has both: side by side, however close its dots are.
        const brief = ([a, b]: [number, number]) => (W < 560 ? `${a}–${b % 100}` : `${a}–${b}`), now = brief(c.latest), then = brief(c.before);
        const thenStart = both < 0 ? 0 : Math.min(x(c.from[picked[both]]!) - halfWidth(then, 9), W - 2 * halfWidth(then, 9)), nowEnd = both < 0 ? 0 : Math.min(x(c.to[picked[both]]) + halfWidth(now, 9), thenStart - 8);
        return <>
          {hover != null && <rect className="wash" x="0" y={top + hover * row} width={W} height={row} />}
          {Array.from({ length: Math.floor(max) + 1 }, (_, v) => <g key={v}><path className="grid" d={`M${x(v)} ${top - 4}V${bottom}`} /><text className="tick" x={x(v)} y={bottom + 18} textAnchor="middle">{v}</text></g>)}
          <path className="ref" d={`M${x(c.spain)} ${top - 30}V${bottom}`} />
          <text className="label quiet" x={Math.min(x(c.spain) - 4, W - 2 * halfWidth(spain))} y={top - 38}>{spain}</text>
          {picked.map((i, k) => {
            const y = mid(k), from = c.from[i], to = c.to[i];
            return (
              <g key={c.iso[i]}>
                <text className="name" x={left(W) - 10} y={y + 5} textAnchor="end">{(W < 560 && t.short[c.iso[i]]) || name(c.iso[i])}</text>
                {from != null && <><path className="change abroad" d={`M${x(from)} ${y}H${x(to)}`} /><circle className="dot before" cx={x(from)} cy={y} r="4.5" /></>}
                <circle className="dot abroad" cx={x(to)} cy={y} r="6" />
              </g>
            );
          })}
          {both >= 0 && <>
            <text className="label halo" x={nowEnd} y={mid(both) - 11} textAnchor="end">{now}</text>
            <text className="label quiet halo" x={thenStart} y={mid(both) - 11}>{then}</text>
          </>}
        </>;
      }}
    </Plot>
  );
}

/** Births by mother, stacked: foreign-born (or foreign) at the bottom and Spanish on top. Years with no data stay empty. */
function Births({ data, by, as }: { data: F09; by: By; as: As }) {
  const all = useT(), t = all.f09, lang = useLang(), b = data.births, { year, total } = b, n = year.length - 1;
  const part = by === "lugar" ? b.abroad : b.foreign, count = by === "lugar" ? b.abroad_births : b.foreign_births, percent = as === "pct";
  const from = part.findIndex((v) => v != null), value = (i: number) => (percent ? part[i]! : count[i]!), whole = (i: number) => (percent ? 100 : total[i]);
  const hundreds = (v: number) => num(Math.round(v / 100) * 100, lang), show = (v: number) => (percent ? pct(v, lang) : hundreds(v));
  const max = percent ? 100 : Math.ceil(Math.max(...total) / 1e5) * 1e5, left = percent ? 34 : 62, [abroad, spain] = t.mother[by];
  const X = (i: number, W: number) => left + (i / n) * (W - left - 8);
  return (
    <Plot heights={[330, 420]} label={`${t.axis.nacimientos[as]}. ${abroad}: ${show(value(from))}, ${year[from]}; ${show(value(n))}, ${year[n]}. ${spain}: ${show(whole(from) - value(from))}, ${year[from]}; ${show(whole(n) - value(n))}, ${year[n]}.`}
      at={(x, W) => { const i = Math.round(((x - left) / (W - left - 8)) * n); return i >= 0 && i <= n ? i : null; }}
      tip={(i, W) => ({ x: X(i, W), content: <><b>{year[i]}</b>{i >= from
        ? <><span>{abroad}: {show(value(i))}</span><span>{spain}: {show(whole(i) - value(i))}</span></> : <span>{t.missing.join(" ")}</span>}<span>{t.total}: {hundreds(total[i])}</span></> })}>
      {(W, H, hover) => {
        const Y = (v: number) => TOP + (H - TOP - BOTTOM) * (1 - v / max), x = (i: number) => X(i, W), span = year.map((_, i) => i).slice(from), xs = span.map(x);
        const phone = W < 560, gap = x(from) - left, mid = Math.round((from + n) / 2);
        return <>
          <YAxis ticks={percent ? [0, 25, 50, 75, 100] : Array.from({ length: max / 1e5 + 1 }, (_, i) => i * 1e5)} y={Y} left={left} width={W} format={(v) => num(v, lang)} />
          <path className="spain-area" d={band(xs, span.map((i) => Y(whole(i))), span.map((i) => Y(value(i)) - 1))} />
          <path className="abroad-area" d={band(xs, span.map((i) => Y(value(i)) + 1), span.map(() => Y(0)))} />
          {from > 0 && <>
            <rect className="blank" x={left + .5} y={TOP} width={gap - 3} height={Y(0) - TOP} />
            <text className="tick" textAnchor="middle">{wrap(t.missing.join(" "), gap / 7.5).map((s, k) => <tspan key={s} x={left + gap / 2} y={H / 2 + k * 17}>{s}</tspan>)}</text>
          </>}
          {!percent && <path className="current national" d={path(total.map((v, i) => [x(i), Y(v)]))} />}
          <path className="zero" d={`M${left} ${Y(0)}H${W}`} />
          {year.filter((y) => y % (phone ? 10 : 5) === 0).map((y) => <text key={y} className="tick" x={Math.min(x(y - year[0]), W - 16)} y={H - 8} textAnchor="middle">{y}</text>)}
          {([[spain, Y(whole(mid) * .62), "label"], [abroad, Y(value(mid) / 2) + 5, "label on-abroad"]] as const).map(([name, y, style]) => {
            const lines = wrap(name, (x(n) - x(from)) / 8.6);
            return <text key={name} className={style} textAnchor="middle">{lines.map((s, k) => <tspan key={s} x={x(mid)} y={y + (k - (lines.length - 1) / 2) * 18}>{s}</tspan>)}</text>;
          })}
          {[from, n].map((i) => {
            // Above the highest point that the number spans.
            const text = show(value(i)), reach = 2 * halfWidth(text, 8.6) + 8, top = Math.min(...span.filter((k) => Math.abs(x(k) - x(i)) <= reach).map((k) => Y(value(k))));
            return <text key={i} className="label" x={i === n ? x(n) - 6 : x(i) + 6} y={top - 8} textAnchor={i === n ? "end" : "start"}>{text}</text>;
          })}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${Y(0)}`} />}
        </>;
      }}
    </Plot>
  );
}
