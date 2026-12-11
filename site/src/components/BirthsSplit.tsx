import { useFigure, type F02, type Split } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Waiting } from "./figure";

const ID = "nacimientos";
const isYear = (v: string) => (v === "2008" || v === "1976" ? v : null);

/** F02: why births changed between two years: number of women, their ages, and births at each age. */
export function BirthsSplit() {
  const t = useT().f02;
  const { data, failed } = useFigure<F02>("f02");
  return (
    <article className="figure" id={ID} data-chart="f02">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F02 }) {
  const all = useT(), t = all.f02, lang = useLang();
  const [from, setFrom] = useParam<string>("desde", "2008", isYear);
  const s = data.pairs.find((p) => p.from === +from)!;
  const rows = [
    { label: t.births(s.from), value: s.births_from, total: true }, { label: t.women(s.women > 0), value: s.women },
    { label: t.ages, value: s.age_mix }, { label: t.rates, value: s.rates }, { label: t.births(s.to), value: s.births_to, total: true },
  ];
  const csv = () => [t.csv, ...data.pairs.map((p) => [p.from, p.to, p.births_from, p.women, p.age_mix, p.rates, p.births_to])];
  const table = () => [[t.part, t.amount], ...rows.map((r) => [r.label, r.value])];
  return (
    <>
      <Choice label={t.compare} value={from} options={data.pairs.map((p) => ({ id: String(p.from), label: `${p.from} → ${p.to}` }))} onChange={setFrom} />
      <Waterfall split={s} rows={rows} />
      <p className="source"><strong>{all.tier.component}.</strong> {t.note} {all.source}: {t.source}</p>
      <ChartMenu file="nacimientos" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.sub(s.from, s.to), source: `${all.tier.component}. ${all.source}: ${t.source}`, section: ID }} />
    </>
  );
}

const ROW = 62, BAR = 22;

function Waterfall({ split, rows }: { split: Split; rows: { label: string; value: number; total?: boolean }[] }) {
  const t = useT().f02, lang = useLang();
  const thousands = (v: number, signed = false) => `${signed && v > 0 ? "+" : ""}${num(Math.round(v / 1000) * 1000, lang)}`;
  // Start and end of each bar: the changes hang from the running total.
  let run = 0;
  const bars = rows.map((r) => { const a = r.total ? 0 : run, b = r.total ? r.value : run + r.value; run = b; return { ...r, a, b }; });
  const max = Math.max(...bars.map((b) => Math.max(b.a, b.b)));
  const H = ROW * rows.length;
  return (
    <Plot heights={[H, H]} label={`${t.sub(split.from, split.to)}: ${rows.map((r) => `${r.label}, ${thousands(r.value, !r.total)}`).join("; ")}.`}>
      {(W) => {
        const x = (v: number) => (v / max) * (W - 70); // room for the value after the longest bar
        return bars.map((b, i) => {
          const y = i * ROW + 26, x0 = x(Math.min(b.a, b.b)), w = Math.max(3, x(Math.abs(b.b - b.a))), up = b.b >= b.a, r = Math.min(4, w / 2);
          return (
            <g key={i}>
              <text className={b.total ? "label" : "name"} x="0" y={y - 7}>{b.label}</text>
              <text className="label" x={b.total ? x0 + w + 8 : x0 - 8} y={y + 16} textAnchor={b.total ? "start" : "end"}>{thousands(b.value, !b.total)}</text>
              <path className={b.total ? "bar strong" : "bar"} d={up
                ? `M${x0} ${y}h${w - r}a${r} ${r} 0 0 1 ${r} ${r}v${BAR - 2 * r}a${r} ${r} 0 0 1 ${-r} ${r}h${r - w}z`
                : `M${x0 + w} ${y}h${r - w}a${r} ${r} 0 0 0 ${-r} ${r}v${BAR - 2 * r}a${r} ${r} 0 0 0 ${r} ${r}h${w - r}z`} />
              {i < bars.length - 1 && <path className="link" d={`M${x(b.b)} ${y + BAR}v${ROW - BAR}`} />}
            </g>
          );
        });
      }}
    </Plot>
  );
}
