import { useFigure, type F10 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { fill } from "../lib/tokens";
import { useParam } from "../lib/url";
import { Plot, halfWidth } from "./chart";
import { ChartMenu } from "./ChartMenu";
import { Choice, FigureHead, Hatch, useHatchId, Waiting } from "./figure";

const ID = "hijos-deseados";
const VIEWS = ["quieren", "tienen", "razones"] as const;
type View = (typeof VIEWS)[number];
const parseView = (v: string) => ((VIEWS as readonly string[]).includes(v) ? (v as View) : null);

/** F10: how many children women want, how many those aged 40 to 49 have, and the reasons they give for the gap. */
export function Wanted() {
  const t = useT().f10;
  const { data, failed } = useFigure<F10>("f10");
  return (
    <article className="figure" id={ID} data-chart="f10">
      <FigureHead title={t.title} dek={t.dek} />
      {data ? <Body data={data} /> : <Waiting failed={failed} />}
    </article>
  );
}

function Body({ data }: { data: F10 }) {
  const all = useT(), t = all.f10, lang = useLang();
  const [view, setView] = useParam<View>("deseo", "quieren", parseView);
  const { gap: g, reasons: r, year } = data, two = (v: number) => num(v, lang, 2);
  const rows = {
    quieren: () => [t.csv.quieren, ...year.map((y, i) => [String(y), ...data.sizes[i], data.mean[i]])],
    tienen: () => [t.csv.tienen, ...year.map((y, i) => [String(y), two(g.wanted[i]), two(g.have[i]), two(g.gap[i]), all.kind[g.kind[i]]])],
    razones: () => [t.csv.razones, ...r.id.map((id, i) => [t.reasons[id], r.before[i], r.latest[i]])],
  }[view];
  const csv = () => (view === "tienen" ? [t.csv.tienen, ...year.map((y, i) => [y, g.wanted[i], g.have[i], g.gap[i], all.kind[g.kind[i]]])] : rows());
  const kind = view === "tienen" ? `${all.kind.modelled}, 1999${all.and}2018; ${all.kind.observed.toLowerCase()}, 2025` : all.kind.observed;
  const legend = view === "razones" ? [{ label: "2025", color: "var(--ink)" }, { label: "2018", color: "var(--muted)" }] : undefined;
  return (
    <>
      <Choice label={all.show} value={view} options={VIEWS.map((id) => ({ id, label: t.views[id] }))} onChange={setView} />
      {view === "razones" && <p className="step"><strong>{t.why}.</strong></p>}
      <p className="axis-title">{t.axis[view]}</p>
      {view === "quieren" && <Sizes data={data} />}
      {view === "tienen" && <Gap data={data} />}
      {view === "razones" && <Reasons data={data} />}
      <p className="source"><strong>{kind}.</strong> {t.notes[view]} {all.source}: {t.source}</p>
      <ChartMenu file={`hijos-deseados-${view}`} csv={csv} table={rows}
        meta={{ title: fill(t.title, lang), subtitle: t.axis[view], source: `${kind}. ${all.source}: ${t.source}`, section: ID, legend }} />
    </>
  );
}

/** Wanted family sizes, one bar per survey, in the colours of the hundred women. */
function Sizes({ data }: { data: F10 }) {
  const all = useT(), t = all.f10, lang = useLang(), row = 74, top = 50, H = top + row * data.year.length, whole = (v: number) => num(v, lang, 0);
  return (
    <Plot heights={[H, H]} label={data.year.map((y, i) => `${y}: ${data.sizes[i].map((v, k) => `${all.sizes[k]}, ${whole(v)}`).join("; ")}. ${t.mean(num(data.mean[i], lang, 2))}.`).join(" ")}>
      {(W) => data.year.map((y, i) => {
        const phone = W < 560; // the first blocks are too narrow for their names: a key goes above instead
        const at = top + i * row, sum = data.sizes[i].reduce((a, b) => a + b);
        let from = 0;
        return (
          <g key={y}>
            <text className="label" x="0" y={at + 13}>{y}</text><text className="name" x={W} y={at + 13} textAnchor="end">{t.mean(num(data.mean[i], lang, 2))}</text>
            {i === 0 && all.sizes.map((name, k) => { // each on its own colour: over its block, or in a row where the blocks are too narrow
              const chip = (s: string) => 2 * halfWidth(s) + 14, before = data.sizes[0].slice(0, k).reduce((p, c) => p + c, 0);
              const x = phone ? all.sizes.slice(0, k).reduce((p, s) => p + chip(s) + 6, 0) : k === 3 ? W - chip(name) : (W * before) / sum;
              return <g key={name} className={`k${k}`}><rect className="size" x={x} y="10" width={chip(name)} height="22" rx="2" /><text className="band" x={x + chip(name) / 2} y="26" textAnchor="middle">{name}</text></g>;
            })}
            {data.sizes[i].map((v, k) => {
              const x = (W * from) / sum, w = (W * v) / sum - (k < 3 ? 2 : 0); from += v;
              return <g key={k} className={`k${k}`}><rect className="size" x={x} y={at + 22} width={w} height="30" />
                <text className="band" x={x + w / 2} y={at + 42} textAnchor="middle">{whole(v)}</text></g>;
            })}
          </g>
        );
      })}
    </Plot>
  );
}

/** Children wanted and had at 40-49. The latest survey isn't comparable yet, so it stands apart. */
function Gap({ data }: { data: F10 }) {
  const t = useT().f10, lang = useLang(), id = useHatchId(), g = data.gap, row = 80, top = 26, apart = 46, n = data.year.length, two = (v: number) => num(v, lang, 2);
  const H = top + row * n + apart + 24, y = (i: number) => top + i * row + row / 2 + (i === n - 1 ? apart : 0), LOW = 1, HIGH = 2.6;
  return (
    <Plot heights={[H, H]} label={data.year.map((s, i) => `${s}: ${t.wanted.toLowerCase()} ${two(g.wanted[i])}, ${t.have.toLowerCase()} ${two(g.have[i])}.`).join(" ")}>
      {(W) => {
        const X = (v: number) => 58 + ((v - LOW) / (HIGH - LOW)) * (W - 78), bottom = H - 24;
        return <>
          <defs><Hatch id={id} /></defs>
          {[1, 1.5, 2, 2.5].map((v) => <g key={v}><path className="grid" d={`M${X(v)} ${top - 8}V${bottom}`} /><text className="tick" x={X(v)} y={bottom + 18} textAnchor="middle">{num(v, lang, 1)}</text></g>)}
          <path className="link" d={`M0 ${y(n - 1) - row / 2 - 14}H${W}`} /><text className="tick halo" x="0" y={y(n - 1) - row / 2 + 4}>{t.apart}</text>
          {data.year.map((s, i) => {
            const a = X(g.have[i]), b = X(g.wanted[i]);
            return (
              <g key={s}>
                <text className="label" x="0" y={y(i) + 5}>{s}</text>
                <rect className="gap-bar" x={a} y={y(i) - 6} width={b - a} height="12" />{g.kind[i] === "modelled" && <rect x={a} y={y(i) - 6} width={b - a} height="12" fill={`url(#${id})`} />}
                <circle className="dot" cx={a} cy={y(i)} r="8" /><circle className="dot before" cx={b} cy={y(i)} r="7" />
                <text className="label halo" x={a} y={y(i) + 26} textAnchor="middle">{two(g.have[i])}</text><text className="label halo" x={b} y={y(i) + 26} textAnchor="middle">{two(g.wanted[i])}</text>
                <text className="label halo" x={(a + b) / 2} y={y(i) - 14} textAnchor="middle">{t.gap(two(g.gap[i]))}</text>
                {i === 0 && <><text className="tick halo" x={a} y={y(i) + 42} textAnchor="middle">{t.have}</text><text className="tick halo" x={b} y={y(i) + 42} textAnchor="middle">{t.wanted}</text></>}
              </g>
            );
          })}
        </>;
      }}
    </Plot>
  );
}

function Reasons({ data }: { data: F10 }) {
  const t = useT().f10, lang = useLang(), r = data.reasons, row = 46, top = 26, whole = (v: number) => num(v, lang, 0);
  // Most given first, with "other" always last.
  const order = r.id.map((id, i) => ({ id, v: r.latest[i], old: r.before[i] })).sort((a, b) => +(a.id === "other") - +(b.id === "other") || b.v - a.v);
  const H = top + row * order.length, max = Math.max(...r.latest, ...r.before);
  return (
    <Plot heights={[H, H]} label={order.map((o) => `${t.reasons[o.id]}: ${whole(o.v)}, 2025; ${whole(o.old)}, 2018`).join(". ")}>
      {(W) => {
        const left = W < 560 ? 148 : 190, w = (v: number) => (v / max) * (W - left - 108), now = W - 58;
        return <>
          <rect className="bar strong" x={now - 48} y="3" width="8" height="9" /><text className="label" x={now} y="12" textAnchor="end">2025</text>
          <path className="before-mark" d={`M${W - 40} 1v13`} /><text className="tick" x={W} y="12" textAnchor="end">2018</text>
          {order.map((o, i) => {
            const y = top + i * row;
            return (
              <g key={o.id}>
                <text className="name" x={left - 12} y={y + 17} textAnchor="end">{t.reasons[o.id]}</text>
                <path className="bar strong" d={`M${left} ${y}h${Math.max(0, w(o.v) - 4)}a4 4 0 0 1 4 4v16a4 4 0 0 1 -4 4H${left}z`} />
                <path className="before-mark ring" d={`M${left + w(o.old)} ${y - 4}v32`} /><path className="before-mark" d={`M${left + w(o.old)} ${y - 4}v32`} />
                <text className="label" x={now} y={y + 17} textAnchor="end">{whole(o.v)}</text><text className="tick" x={W} y={y + 17} textAnchor="end">{whole(o.old)}</text>
              </g>
            );
          })}
        </>;
      }}
    </Plot>
  );
}
