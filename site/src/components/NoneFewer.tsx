import { useFigure, type F06 } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { useReader, useYearParam } from "../lib/url";
import { Plot, XYears, YAxis, band, halfWidth, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Hatch, MineButton, Select, useHatchId, useYearOptions, Waiting } from "./figure";

const ID = "menos-o-ninguno-parte", FROM = 1940, TO = 1980;

/** F06: how much of the change between two birth years comes from mothers' children, and how much from women with none. */
export function NoneFewer() {
  const t = useT().f06;
  const { data, failed } = useFigure<F06>("f06");
  return (
    <article className="figure" id={ID} data-chart="f06">
      <FigureHead title={t.title} dek={t.dek} points={t.points} explains={[1, 2]} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F06 }) {
  const all = useT(), t = all.f06, lang = useLang(), options = useYearOptions();
  const first = data.year[0], last = data.year[data.year.length - 1];
  const [a, setA] = useYearParam("de", FROM, first, last - 1);
  const [b0, setB] = useYearParam("a", TO, first + 1, last);
  const [reader] = useReader();
  const b = Math.max(b0, a + 1);
  const change = (y: number) => data.ccf[y - first] - data.ccf[a - first];
  const none = (y: number) => data.none[a - first][y - a - 1];
  const total = change(b), n = none(b), f = total - n;
  const signed = (v: number) => `${v > 0 ? "+" : ""}${num(v, lang, 2)}`;
  // Percentages only make sense when both parts push the same way.
  const share = (v: number) => (n * f > 0 ? pct((100 * v) / total, lang, 0) : "");
  const without = (y: number) => 100 * data.childless[y - first], perMother = (y: number) => data.ccf[y - first] / (1 - data.childless[y - first]);
  const two = (v: number) => num(v, lang, 2), whole = (v: number) => num(v, lang, 0);
  const names: Names = [{ label: t.fewer(f < 0), value: signed(f), share: share(f) }, { label: t.none(n < 0), value: signed(n), share: share(n) }];
  const years = data.year.filter((y) => y > a);
  const csv = () => [t.csv, ...years.map((y) => [a, y, data.ccf[y - first], +perMother(y).toFixed(3), +without(y).toFixed(1), +change(y).toFixed(3), +(change(y) - none(y)).toFixed(3), none(y), all.kind[data.kind[y - first]]])];
  const table = () => [t.csv.slice(1), ...years.map((y) => [String(y), two(data.ccf[y - first]), two(perMother(y)), num(without(y), lang, 1), signed(change(y)), signed(change(y) - none(y)), signed(none(y)), all.kind[data.kind[y - first]]])];
  const modelled = data.kind[b - first] === "modelled" || data.kind[a - first] === "modelled";
  const kind = all.kind[modelled ? "modelled" : "observed"];
  const mine = reader && reader >= first && reader <= last ? reader : null;
  return (
    <>
      <div className="pair versus">
        <Select label={t.from} value={a} options={options(data.year.slice(0, -1), mine)} onChange={setA} />
        <Select label={t.to} value={b} options={options(years, mine)} onChange={setB} />
        {mine && mine > a && mine !== b && <MineButton year={mine} onClick={() => setB(mine)} />}
      </div>
      <p className="step">{t.result(b, a, num(Math.abs(total), lang, 2), total < 0)}</p>
      {n * f < 0 && <p className="step quiet">{t.opposite}</p>}
      <p className="axis-title">{t.axis}</p>
      <Loss data={data} a={a} b={b} reader={mine} none={none} names={names} tip={(y) => <><b>{t.born(y)}</b><span>{t.children(two(data.ccf[y - first]))}</span><span>{t.perMother(two(perMother(y)))}</span><span>{t.without(whole(without(y)))}</span></>} />
      <ChartMenu about={<><strong>{all.tier.component}. {kind}.</strong> {t.note} {all.source}: {all.f05.source}</>}
        file="menos-o-ninguno" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.result(b, a, num(Math.abs(total), lang, 2), total < 0), source: `${all.tier.component}. ${kind}. ${all.f05.note} ${all.source}: ${all.f05.source}`, section: ID }} />
    </>
  );
}

/** HIGH leaves the highest birth year just enough room for its label, right under the axis title. */
const LEFT = 34, TOP = 24, LOW = 1.2, HIGH = 2.7;
/** The two parts, fewer and none: their name, their size and their percentage. */
type Names = { label: string; value: string; share: string }[];

function Loss({ data, a, b, reader, none, names, tip }: { data: F06; a: number; b: number; reader: number | null; none: (y: number) => number; names: Names; tip: (y: number) => React.ReactNode }) {
  const t = useT().f06, lang = useLang(), id = useHatchId();
  const { year, ccf } = data, first = year[0], last = year[year.length - 1], base = ccf[a - first];
  const X = (y: number, W: number) => LEFT + 4 + ((y - first) / (last - first)) * (W - LEFT - 14);
  return (
    <Plot heights={[408, 414]} label={`${t.label(a, b, num(base, lang, 2), num(ccf[b - first], lang, 2))} ${names.map((m) => `${m.label}: ${m.value}${m.share && ` (${m.share})`}`).join(". ")}.`}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT - 4) / (W - LEFT - 14)) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: tip(y) })}>
      {(W, H, hover) => {
        const phone = W < 560, BOTTOM = phone ? 100 : 78; // the years and, under them, what each colour is
        const Y = (v: number) => TOP + ((H - TOP - BOTTOM) * (HIGH - v)) / (HIGH - LOW), x = (y: number) => X(y, W);
        const span = year.filter((y) => y >= a && y <= b), xs = span.map(x), top = span.map(() => Y(base));
        // Family size starts at the base line and childlessness follows it. When they pull in opposite directions, each goes to its own side.
        const parts = span.map((y) => { const n = y === a ? 0 : none(y); return { y, n, f: y === a ? 0 : ccf[y - first] - base - n }; });
        const edge = (p: { f: number; n: number }, sign: number) => (p.f * sign > 0 ? base + p.f : base);
        // Childlessness is drawn in runs of one sign, each ending exactly where it crosses zero.
        const runs: { x: number; from: number; to: number }[][] = [[]];
        parts.forEach((p, i) => {
          const q = parts[i - 1], sign = Math.sign(p.n || q?.n || parts[i + 1]?.n || 1);
          if (q && q.n * p.n < 0) {
            const k = q.n / (q.n - p.n), zero = { f: q.f + k * (p.f - q.f), n: 0 }, at = x(q.y + k);
            for (const s of [-sign, sign]) { const v = edge(zero, s); if (s === sign) runs.push([]); runs[runs.length - 1].push({ x: at, from: v, to: v }); }
          }
          const from = edge(p, sign); runs[runs.length - 1].push({ x: x(p.y), from, to: from + p.n });
        });
        const solid = year.filter((_, i) => data.kind[i] === "observed"), model = year.filter((y) => y >= solid[solid.length - 1]);
        const hatched = span.filter((y) => y >= model[0]);
        const hatchEdge = (pick: (...v: number[]) => number) => parts.slice(-hatched.length).map((p) => Y(base + pick(0, p.f, p.n, p.f + p.n)));
        // Each number goes inside its area, as near the later year as it fits. Where the second area is too thin, its
        // number goes beside it, in its colour; and if there's no room for that either, with the name below.
        const size = phone ? 16 : 20, total = ccf[b - first] - base;
        const inside = (p: { f: number; n: number }, k: number) => {
          const from = k ? edge(p, Math.sign(p.n)) : base, to = from + (k ? p.n : p.f), line = base + p.f + p.n;
          return [p.f * p.n < 0 && (line - from) * (line - to) < 0 ? line : from, to].map(Y).sort((i, j) => i - j); // the line can cross the larger part
        };
        const labels = names.map((m, k) => {
          const w = 2 * halfWidth(m.value, size * .56), start = x(b) - (total > 0 ? 28 : 9);
          for (let right = start; right > start - (x(b) - x(a)) * .3 && right - w > x(a); right -= 4) {
            const under = parts.filter((p) => x(p.y) >= right - w - 5 && x(p.y) <= right + 5).map((p) => inside(p, k));
            const top = Math.max(...under.map((u) => u[0])), foot = Math.min(...under.map((u) => u[1]));
            if (foot - top > size * .95) return { ...m, x: right, y: (top + foot) / 2 + size * .35, style: k ? "inside on-none" : "inside on-fewer" };
          }
          const near = Math.round(b - (b - a) * .25);
          return k && b - a >= 15 && total < 0 && names[0].value[0] === m.value[0] ? { ...m, x: x(near) - 9, y: Y(ccf[near - first]) + 18, style: "inside beside halo" } : { ...m, x: 0, y: null, style: "" };
        });
        const placed = labels.every((m) => m.y != null); // both in the chart, or both with the names
        let keyX = LEFT;
        return <>
          <defs><Hatch id={id} /></defs>
          <YAxis ticks={[1.5, 2, 2.5]} y={Y} left={LEFT} width={W} format={(v) => num(v, lang, 1)} />
          <path className="fewer-area" d={band(xs, top, parts.map((p) => Y(base + p.f)))} />
          {runs.map((r, i) => <path key={i} className="none-area" d={band(r.map((p) => p.x), r.map((p) => Y(p.from)), r.map((p) => Y(p.to)))} />)}
          {hatched.length > 1 && <path d={band(hatched.map(x), hatchEdge(Math.max), hatchEdge(Math.min))} fill={`url(#${id})`} />}
          <path className="ref" d={`M${x(a)} ${Y(base)}H${x(b)}`} />
          <path className="current" d={path(solid.map((y) => [x(y), Y(ccf[y - first])]))} />
          <path className="current modelled" d={path(model.map((y) => [x(y), Y(ccf[y - first])]))} />
          <path className="zero" d={`M${LEFT} ${H - BOTTOM}H${W}`} />
          <XYears years={year.filter((y) => y % (phone ? 20 : 10) === 0)} x={x} y={H - BOTTOM + 28} width={W} reader={reader} />
          {reader && reader !== a && reader !== b && <circle className="dot you-dot" cx={x(reader)} cy={Y(ccf[reader - first])} r="5.5" />}
          {[a, b].map((y, i) => (
            <g key={i}>
              <circle className="dot" cx={x(y)} cy={Y(ccf[y - first])} r="5" />
              <text className="label halo" x={Math.min(x(y), W - 18)} y={Y(ccf[y - first]) + ((i === 1) === ccf[b - first] < base ? 24 : -13)} textAnchor="middle">{num(ccf[y - first], lang, 2)}</text>
            </g>
          ))}
          {placed && labels.map((m, k) => <text key={k} className={m.style} x={m.x} y={m.y!} textAnchor="end" style={{ fontSize: size }}>{m.value}</text>)}
          {labels.map((m, k) => {
            const text = placed ? m.label : `${m.label}: ${m.value}`, at = phone ? LEFT : keyX, y = H - (phone ? 34 - k * 24 : 10);
            keyX += 2 * halfWidth(text, 8) + 48;
            return <g key={k}><rect className={k ? "none-area" : "fewer-area"} x={at} y={y - 12} width="14" height="14" /><text className="name" x={at + 22} y={y}>{text}</text></g>;
          })}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}
