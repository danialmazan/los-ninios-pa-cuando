import { useFigure, type F02 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill, TOKENS } from "../lib/tokens";
import { useReader, useYearParam } from "../lib/url";
import { Plot } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { FigureHead, Select, useYearOptions, Waiting } from "./figure";

/** The last year at replacement level, as in F01 and F03 (docs/DECISIONS.md, Years). */
const ID = "nacimientos", BASE = TOKENS.replacement_last_year.value;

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
  const all = useT(), t = all.f02, lang = useLang(), options = useYearOptions();
  const first = data.from[0], last = data.from[data.from.length - 1], to = data.to;
  const [from, setFrom] = useYearParam("desde", BASE, first, last);
  const [reader] = useReader();
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const i = from - first, change = data.births_to - data.births_from[i];
  const older = data.over40_to - data.over40_from[i] >= 1;
  const thousands = (v: number, signed = false) => `${signed && v > 0 ? "+" : ""}${num(Math.round(v / 1000) * 1000, lang)}`;
  const rows = [
    { label: t.births(from), value: data.births_from[i], total: true }, { label: t.women(data.women[i] > 0), value: data.women[i] },
    { label: t.ages(older), value: data.age_mix[i] }, { label: t.rates(data.rates[i] < 0), value: data.rates[i] }, { label: t.births(to), value: data.births_to, total: true },
  ];
  const csv = () => [t.csv, ...data.from.map((y, k) => [y, to, data.births_from[k], data.women[k], data.age_mix[k], data.rates[k], data.births_to])];
  const table = () => [[t.part, t.amount], ...rows.map((r) => [r.label, r.value])];
  return (
    <>
      <div className="pair">
        <Select label={t.compare(to)} value={from} options={options(data.from, mine)} onChange={setFrom} />
        {[BASE, mine].map((y) => y && y !== from && <button key={y} type="button" className={y === mine ? "jump mine" : "jump"} onClick={() => setFrom(y)}>{y === mine ? all.mine(y) : y}</button>)}
      </div>
      <p className="step" aria-live="polite">{t.result(from, to, thousands(Math.abs(change)), change < 0)}</p>
      <Waterfall label={t.sub(from, to)} rows={rows} format={thousands} />
      {older && <p className="note">{t.whyAge(from, to, num(data.over40_from[i], lang), num(data.over40_to, lang))}</p>}
      <p className="source"><strong>{all.tier.component}.</strong> {t.note} {all.source}: {t.source}</p>
      <ChartMenu file="nacimientos" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.sub(from, to), source: `${all.tier.component}. ${all.source}: ${t.source}`, section: ID }} />
    </>
  );
}

const ROW = 62, BAR = 22;

function Waterfall({ label, rows, format }: { label: string; rows: { label: string; value: number; total?: boolean }[]; format: (v: number, signed?: boolean) => string }) {
  // Start and end of each bar: the changes hang from the running total.
  let run = 0;
  const bars = rows.map((r) => { const a = r.total ? 0 : run, b = r.total ? r.value : run + r.value; run = b; return { ...r, a, b }; });
  const max = Math.max(...bars.map((b) => Math.max(b.a, b.b)));
  const H = ROW * rows.length;
  return (
    <Plot heights={[H, H]} label={`${label}: ${rows.map((r) => `${r.label}, ${format(r.value, !r.total)}`).join("; ")}.`}>
      {(W) => {
        const x = (v: number) => (v / max) * (W - 70); // room for the value after the longest bar
        return bars.map((b, i) => {
          const y = i * ROW + 26, x0 = x(Math.min(b.a, b.b)), w = Math.max(3, x(Math.abs(b.b - b.a))), up = b.b >= b.a, r = Math.min(4, w / 2);
          const after = b.total || up; // the value goes after a bar that grows and before one that shrinks
          return (
            <g key={i}>
              <text className={b.total ? "label" : "name"} x="0" y={y - 7}>{b.label}</text>
              <text className="label" x={after ? x0 + w + 8 : x0 - 8} y={y + 16} textAnchor={after ? "start" : "end"}>{format(b.value, !b.total)}</text>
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
