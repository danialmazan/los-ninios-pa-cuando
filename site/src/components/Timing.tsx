import { useFigure, type F04 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam, useReader } from "../lib/url";
import { Plot, XYears, YAxis, band, path } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Callout, Choice, FigureHead, Hatch, useHatchId, Waiting } from "./figure";
import { Rich } from "./Mark";

const ID = "efecto-del-retraso", STEPS = ["1", "2", "3"] as const;
/** The year in which having children later took most away. */
const worstOf = (d: F04) => d.year.map((y, i) => [d.high[i] - d.tfr[i], y]).sort((a, b) => b[0] - a[0])[0][1];
const parseStep = (v: string) => (STEPS as readonly string[]).includes(v) ? v : null;

/** F04: children per woman with and without the effect of having children later. */
export function Timing() {
  const t = useT().f04;
  const { data, failed } = useFigure<F04>("f04");
  return (
    <article className="figure" id={ID} data-chart="f04">
      <FigureHead title={t.title} dek={t.dek} explains={[0]} />
      <Callout title={t.whyTitle} text={t.why} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F04 }) {
  const all = useT(), t = all.f04, lang = useLang();
  const [step, setStep] = useParam("paso", "3", parseStep);
  const WORST = worstOf(data), i = data.year.indexOf(WORST);
  const gap = num(data.high[i] - data.tfr[i], lang, 2);
  const csv = () => [t.csv, ...data.year.map((y, k) => [y, data.tfr[k], data.low[k], data.high[k]])];
  const two = (v: number) => num(v, lang, 2);
  const table = () => [t.csv, ...data.year.map((y, k) => [String(y), two(data.tfr[k]), two(data.low[k]), two(data.high[k])])];
  return (
    <>
      <Choice label={t.stepLabel} value={step} options={STEPS.map((s, k) => ({ id: s as string, label: t.steps[k] }))} onChange={setStep} />
      <p className="step" aria-live="polite"><Rich text={t.explain[+step - 1](WORST, gap)} /></p>
      <p className="axis-title">{t.axis}</p>
      <Lines data={data} step={+step} />
      {+step > 1 && <ul className="keys">
        <li><BandKey />{t.band}</li>
        <li><svg viewBox="0 0 20 14" aria-hidden="true"><path className="edge-line single" d="M0 7h20" /></svg>{t.single(data.single.filter((y) => y > 2000).join(all.and))}</li>
      </ul>}
      <p className="source"><strong>{all.tier.component}. {all.kind.modelled}.</strong> {t.note} {all.source}: {t.source}</p>
      <ChartMenu file="efecto-del-retraso" csv={csv} table={table}
        meta={{ title: fill(t.title, lang), subtitle: t.axis, source: `${all.tier.component}. ${all.kind.modelled}. ${all.source}: ${t.source}`, section: ID,
          legend: +step > 1 ? [{ label: t.official, color: "var(--ink)" }, { label: t.band, color: "var(--later)" }] : undefined }} />
    </>
  );
}

function BandKey() {
  const id = useHatchId();
  return <svg viewBox="0 0 20 14" aria-hidden="true"><defs><Hatch id={id} /></defs><rect className="later-band" width="20" height="14" /><rect width="20" height="14" fill={`url(#${id})`} /></svg>;
}

const LEFT = 34, TOP = 12, BOTTOM = 34, LOW = 0.8, HIGH = 2.85;

function Lines({ data, step }: { data: F04; step: number }) {
  const t = useT().f04, lang = useLang(), id = useHatchId(), [reader] = useReader();
  const { year, tfr, low, high } = data, first = year[0], last = year[year.length - 1], n = year.length, WORST = worstOf(data);
  const mine = reader && reader >= first && reader <= last ? reader : null;
  const X = (y: number, W: number) => LEFT + 4 + ((y - first) / (last - first)) * (W - LEFT - 12);
  const range = (i: number) => low[i].toFixed(2) === high[i].toFixed(2) ? num(low[i], lang, 2) : `${num(low[i], lang, 2)}–${num(high[i], lang, 2)}`;
  const worst = year.indexOf(WORST), edge = year.findIndex((y) => y > 2000 && data.single.includes(y)) - 1;
  return (
    <Plot heights={[330, 420]} label={t.label(num(tfr[n - 1], lang, 2), range(n - 1), last)}
      at={(x, W) => { const y = Math.round(first + ((x - LEFT - 4) / (W - LEFT - 12)) * (last - first)); return y >= first && y <= last ? y : null; }}
      tip={(y, W) => ({ x: X(y, W), content: <><b>{y}</b><span>{t.official}: {num(tfr[y - first], lang, 2)}</span>{step > 1 && <span>{t.adjusted}: {range(y - first)}</span>}</> })}>
      {(W, H, hover) => {
        const Y = (v: number) => TOP + ((H - TOP - BOTTOM) * (HIGH - v)) / (HIGH - LOW), x = (y: number) => X(y, W), xs = year.map(x);
        const mid = (i: number) => (low[i] + high[i]) / 2;
        return <>
          <defs><Hatch id={id} /></defs>
          <YAxis ticks={[1, 1.5, 2, 2.5]} y={Y} left={LEFT} width={W} format={(v) => num(v, lang, 1)} />
          {step === 3 && <path className="later-gap" d={band(xs, low.map(Y), tfr.map(Y))} />}
          {step > 1 && <>
            <path className="later-band" d={band(xs, high.map(Y), low.map(Y))} /><path d={band(xs, high.map(Y), low.map(Y))} fill={`url(#${id})`} />
            <path className="edge-line" d={path(xs.slice(0, edge + 1).map((v, i) => [v, Y(high[i])]))} /><path className="edge-line" d={path(xs.slice(0, edge + 1).map((v, i) => [v, Y(low[i])]))} />
            <path className="edge-line single" d={path(xs.slice(edge).map((v, i) => [v, Y(mid(edge + i))]))} />
          </>}
          <path className="current" d={path(xs.map((v, i) => [v, Y(tfr[i])]))} />
          <XYears years={year.filter((y) => y % 10 === 0)} x={x} y={H - 6} width={W} reader={mine} />
          {mine && <circle className="dot you-dot" cx={x(mine)} cy={Y(tfr[mine - first])} r="5.5" />}
          <text className="label halo" x={x(1997)} y={Y(tfr[1997 - first]) + 24} textAnchor="middle">{t.official}</text>
          {step > 1 && <text className="label halo" x={x(1993)} y={Y(high[1993 - first]) - 12}>{t.adjusted}</text>}
          {step === 3 && <g className="measure"><path d={`M${x(WORST)} ${Y(mid(worst))}V${Y(tfr[worst])}`} /><text className="label halo" x={x(WORST) - 7} textAnchor="end" y={Y(mid(worst)) + 28}>{num(tfr[worst] - mid(worst), lang, 1)}</text></g>}
          {hover != null && <path className="cross" d={`M${x(hover)} ${TOP}V${H - BOTTOM}`} />}
        </>;
      }}
    </Plot>
  );
}
