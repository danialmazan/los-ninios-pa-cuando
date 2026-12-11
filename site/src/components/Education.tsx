import { useFigure, type F08 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Hatch, useHatchId, Waiting } from "./figure";

const ID = "estudios";
type Measure = "none" | "ccf";
const MEASURE: Record<string, Measure> = { sin: "none", hijos: "ccf" };
const oneOf = (...ids: string[]) => (v: string) => (ids.includes(v) ? v : null);
const parseMeasure = oneOf("sin", "hijos"), parseMix = oneOf("suyos", "1941");
/** Where each measure's scale starts and ends, and its gridlines. */
const SCALE: Record<Measure, { from: number; to: number; ticks: number[]; digits: number }> = {
  none: { from: 0, to: 30, ticks: [0, 10, 20, 30], digits: 0 }, ccf: { from: 1, to: 2.75, ticks: [1, 1.5, 2, 2.5], digits: 2 },
};

/** F08: childlessness and children per woman by education, oldest and youngest birth years. */
export function Education() {
  const t = useT().f08;
  const { data, failed } = useFigure<F08>("f08");
  return (
    <article className="figure" id={ID} data-chart="f08">
      <FigureHead title={t.title} dek={t.dek} explains={[1, 2]} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F08 }) {
  const all = useT(), t = all.f08, lang = useLang();
  const [param, setParam] = useParam<string>("medida", "sin", parseMeasure);
  const [mix, setMix] = useParam<string>("mezcla", "suyos", parseMix);
  const measure = MEASURE[param], scenario = mix === "1941", m = data[measure], last = data.from.length - 1;
  const years = (i: number) => `${data.from[i]}–${data.to[i]}`;
  const f = (v: number) => num(v, lang, SCALE[measure].digits);
  const levels = [...t.levels, t.everyone];
  const text = scenario ? t.scenario[measure](years(last), years(0), f(m.scenario[last]), f(m.all[last])) : t.result[measure](years(last), years(0), f(m.all[last]), f(m.all[0]));
  const csv = () => [t.csv, ...data.from.flatMap((_, i) => data.edu.map((_, k) => [years(i), t.levels[k], data.share[i][k], data.none.edu[i][k], data.ccf.edu[i][k], data.women[i][k], all.kind[data.kind[i]]]))];
  const table = () => [[t.born, ...levels], ...data.from.map((_, i) => [years(i), ...m.edu[i].map(f), f(m.all[i])])];
  const kind = t.kind(String(data.to[last - 1]), years(last));
  return (
    <>
      <Choice label={all.f01.viewLabel} value={param} options={[{ id: "sin", label: t.measures.none }, { id: "hijos", label: t.measures.ccf }]} onChange={setParam} />
      <Choice label={t.mixLabel(years(last))} value={mix} options={[{ id: "suyos", label: t.own }, { id: "1941", label: t.others(years(0)) }]} onChange={setMix} />
      <p className="step">{text}</p>
      <p className="axis-title">{t.axis[measure]}</p>
      <Rows data={data} measure={measure} scenario={scenario} years={years} />
      <ul className="keys">
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><circle className="dot before" cx="10" cy="7" r="5" /></svg>{t.key(years(0), all.kind[data.kind[0]])}</li>
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><circle className={`dot ${measure}`} cx="10" cy="7" r="5.5" /></svg>{t.key(years(last), all.kind[data.kind[last]])}</li>
      </ul>
      <p className="source"><strong>{all.tier.correlate}. {kind}</strong> {t.note} {all.source}: {all.f05.source}</p>
      <ChartMenu file="estudios" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: `${t.axis[measure]}. ${text}`, source: `${all.tier.correlate}. ${kind} ${t.levelsNote} ${all.source}: ${all.f05.source}`, section: ID,
          legend: [{ label: years(0), color: "var(--muted)" }, { label: years(last), color: `var(--${measure === "none" ? "none" : "fewer"})` }] }} />
    </>
  );
}

const ROW = 60, BAR = 26, SIDE = 34;

function Rows({ data, measure, scenario, years }: { data: F08; measure: Measure; scenario: boolean; years: (i: number) => string }) {
  const t = useT().f08, lang = useLang(), id = useHatchId();
  const m = data[measure], s = SCALE[measure], last = data.from.length - 1, f = (v: number) => num(v, lang, s.digits);
  const rows = [...t.levels.map((label, k) => ({ label, from: m.edu[0][k], to: m.edu[last][k], real: null as number | null })),
    { label: t.everyone, from: m.all[0], to: scenario ? m.scenario[last] : m.all[last], real: scenario ? m.all[last] : null }];
  const bars = [{ label: t.barLabel(years(0)), share: data.share[0], hatched: false }, { label: scenario ? t.asScenario(years(last)) : t.barLabel(years(last)), share: scenario ? data.share[0] : data.share[last], hatched: true }];
  const plotEnd = rows.length * ROW + 12, mixTop = plotEnd + 66, H = mixTop + bars.length * (BAR + 36);
  const label = `${rows.map((r) => `${r.label}: ${f(r.from)} → ${f(r.to)}`).join("; ")}. ${t.mixAxis}: ${bars.map((b) => `${b.label}: ${b.share.map((v, k) => `${t.levels[k]}, ${num(v, lang)}`).join("; ")}`).join(". ")}.`;
  return (
    <Plot heights={[H, H]} label={label}>
      {(W) => {
        const X = (v: number) => SIDE + ((v - s.from) / (s.to - s.from)) * (W - SIDE * 2);
        return <>
          <defs><Hatch id={id} /></defs>
          {s.ticks.map((v) => <g key={v}><path className="grid" d={`M${X(v)} 8V${plotEnd}`} /><text className="tick" x={X(v)} y={plotEnd + 17} textAnchor="middle">{num(v, lang, measure === "ccf" ? 1 : 0)}</text></g>)}
          {rows.map((r, k) => {
            const y = k * ROW + 42, up = r.to >= r.from, everyone = k === rows.length - 1;
            return (
              <g key={k}>
                {everyone && <path className="grid strong" d={`M0 ${y - 39}H${W}`} />}
                {!everyone && <rect className={`edu${k}`} x="0" y={y - 33} width="12" height="12" />}
                <text className={`${everyone ? "label" : "name"} halo`} x={everyone ? 0 : 19} y={y - 22}>{r.label}</text>
                <path className={`change ${measure}`} d={`M${X(r.from)} ${y}H${X(r.to)}`} />
                {r.real != null && <><circle className={`dot real ${measure}`} cx={X(r.real)} cy={y} r="6" />
                  <text className="label quiet halo" x={X(r.real) + (r.real >= r.from ? 12 : -12)} y={y + 5} textAnchor={r.real >= r.from ? "start" : "end"}>{f(r.real)}</text></>}
                <circle className="dot before" cx={X(r.from)} cy={y} r="6" />
                <circle className={`dot ${measure}`} cx={X(r.to)} cy={y} r="7" />
                <text className="label quiet halo" x={X(r.from) + (up ? -12 : 12)} y={y + 5} textAnchor={up ? "end" : "start"}>{f(r.from)}</text>
                <text className="label halo" x={r.real != null ? X(r.to) : X(r.to) + (up ? 13 : -13)} y={r.real != null ? y - 13 : y + 5} textAnchor={r.real != null ? "middle" : up ? "start" : "end"}>{f(r.to)}</text>
              </g>
            );
          })}
          <text className="axis-text" x="0" y={mixTop - 14}>{t.mixAxis}</text>
          {bars.map((b, i) => {
            const y = mixTop + i * (BAR + 36); let x = 0;
            return (
              <g key={i}>
                <text className="name" x="0" y={y + 15}>{b.label}</text>
                {b.share.map((v, k) => {
                  const w = (v / 100) * W, at = x; x += w;
                  return <g key={k}><rect className={`edu${k}`} x={at} y={y + 23} width={Math.max(1, w - (k < 2 ? 2 : 0))} height={BAR} />
                    {b.hatched && <rect x={at} y={y + 23} width={Math.max(1, w - (k < 2 ? 2 : 0))} height={BAR} fill={`url(#${id})`} />}
                    <text className={`label on-edu${k}`} x={at + w / 2 - 1} y={y + 41} textAnchor="middle">{num(v, lang)}</text></g>;
                })}
              </g>
            );
          })}
        </>;
      }}
    </Plot>
  );
}
