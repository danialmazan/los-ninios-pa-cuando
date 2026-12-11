import { useFigure, type F06 } from "../data";
import { useLang, useT } from "../i18n";
import { num, pct } from "../lib/format";
import { fill } from "../lib/tokens";
import { useReader, useYearParam } from "../lib/url";
import { Plot, YAxis, band, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Hatch, useHatchId, Waiting } from "./figure";
import { Rich } from "./Mark";

const ID = "menos-o-ninguno-parte", FROM = 1940;

/** F06: how much of the change between two birth years is smaller families, and how much childlessness. */
export function NoneFewer() {
  const t = useT().f06;
  const { data, failed } = useFigure<F06>("f06");
  return (
    <article className="figure" id={ID} data-chart="f06">
      <FigureHead title={t.title} dek={t.dek} explains={[1, 2]} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F06 }) {
  const all = useT(), t = all.f06, lang = useLang();
  const first = data.year[0], last = data.year[data.year.length - 1];
  const [a, setA] = useYearParam("de", FROM, first, last - 1);
  const [b0, setB] = useYearParam("a", last, first + 1, last);
  const [reader] = useReader();
  const b = Math.max(b0, a + 1);
  const change = (y: number) => data.ccf[y - first] - data.ccf[a - first];
  const none = (y: number) => data.none[a - first][y - a - 1];
  const total = change(b), n = none(b), f = total - n;
  const signed = (v: number) => `${v > 0 ? "+" : ""}${num(v, lang, 2)}`;
  // Percentages only make sense when both parts push the same way.
  const share = (v: number) => (n * f > 0 ? pct((100 * v) / total, lang, 0) : "");
  const rows = [{ part: 1, label: t.fewer(f < 0), value: f }, { part: 2, label: t.none(n < 0), value: n }];
  const years = data.year.filter((y) => y > a);
  const csv = () => [t.csv, ...years.map((y) => [a, y, data.ccf[y - first], +change(y).toFixed(3), +(change(y) - none(y)).toFixed(3), none(y), all.kind[data.kind[y - first]]])];
  const table = () => [t.csv.slice(1), ...years.map((y) => [String(y), num(data.ccf[y - first], lang, 2), signed(change(y)), signed(change(y) - none(y)), signed(none(y)), all.kind[data.kind[y - first]]])];
  const modelled = data.kind[b - first] === "modelled" || data.kind[a - first] === "modelled";
  const kind = all.kind[modelled ? "modelled" : "observed"];
  const mine = reader && reader > a && reader <= last ? reader : null;
  return (
    <>
      <div className="pair">
        <Select label={t.from} value={a} years={data.year.slice(0, -1)} onChange={setA} />
        <Select label={t.to} value={b} years={years} onChange={setB} />
        {mine && mine !== b && <button type="button" className="jump" onClick={() => setB(mine)}>{all.f05.you(mine)}</button>}
      </div>
      <p className="step">{t.result(b, a, num(Math.abs(total), lang, 2), total < 0)}</p>
      <ul className="split">{rows.map((r) => <li key={r.part} className={`p${r.part}`}><i aria-hidden="true" /><span>{r.label}</span><b>{signed(r.value)}</b><em>{share(r.value)}</em></li>)}</ul>
      {n * f < 0 && <p className="step quiet">{t.opposite}</p>}
      <p className="axis-title">{t.axis}</p>
      <Loss data={data} a={a} b={b} reader={reader && reader >= first && reader <= last ? reader : null} none={none} />
      <p className="note"><Rich text={t.sum} /></p>
      <p className="source"><strong>{all.tier.component}. {kind}.</strong> {t.note} {all.source}: {all.f05.source}</p>
      <ChartMenu file="menos-o-ninguno" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.result(b, a, num(Math.abs(total), lang, 2), total < 0), source: `${all.tier.component}. ${kind}. ${all.f05.note} ${all.source}: ${all.f05.source}`, section: ID,
          legend: rows.map((r) => ({ label: `${r.label}: ${signed(r.value)}`, color: r.part === 1 ? "var(--fewer)" : "var(--none)" })) }} />
    </>
  );
}

function Select({ label, value, years, onChange }: { label: string; value: number; years: number[]; onChange: (y: number) => void }) {
  return <label className="select"><span>{label}</span><select value={value} onChange={(e) => onChange(+e.target.value)}>{years.map((y) => <option key={y}>{y}</option>)}</select></label>;
}

const LEFT = 34, TOP = 14, BOTTOM = 44, LOW = 1.2, HIGH = 2.9;

function Loss({ data, a, b, reader, none }: { data: F06; a: number; b: number; reader: number | null; none: (y: number) => number }) {
  const all = useT(), t = all.f06, lang = useLang(), id = useHatchId();
  const { year, ccf } = data, first = year[0], last = year[year.length - 1], base = ccf[a - first];
  const X = (y: number, W: number) => LEFT + 4 + ((y - first) / (last - first)) * (W - LEFT - 14);
  return (
    <Plot heights={[320, 400]} label={t.label(a, b, num(base, lang, 2), num(ccf[b - first], lang, 2))}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT - 4) / (W - LEFT - 14)) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{t.born(y)}</b><span>{t.children(num(ccf[y - first], lang, 2))}</span></> })}>
      {(W, H, hover) => {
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
          {year.filter((y) => y % (W < 560 ? 20 : 10) === 0).map((y) => <text key={y} className="tick" x={x(y)} y={H - BOTTOM + 28} textAnchor="middle">{y}</text>)}
          {[a, b].map((y, i) => (
            <g key={i}>
              <circle className="dot" cx={x(y)} cy={Y(ccf[y - first])} r="5" />
              <text className="label halo" x={Math.min(x(y), W - 18)} y={Y(ccf[y - first]) + ((i === 1) === ccf[b - first] < base ? 24 : -13)} textAnchor="middle">{num(ccf[y - first], lang, 2)}</text>
            </g>
          ))}
          {reader && <path className="you" d={`M${x(reader)} ${H - BOTTOM + 2}l-6 10h12z`} />}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}
