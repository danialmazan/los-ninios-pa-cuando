import { useFigure, type Born, type F01, type F03, type F05, type F07 } from "../data";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { cardPng } from "../lib/share";
import { pagePath, yearQuery } from "../lib/paths";
import { useLocationTick, useReader } from "../lib/url";
import { BirthYear } from "./BirthYear";
import { ChartMenu } from "./ChartMenu";
import { halfWidth, wrap } from "./chart";
import { FigureHead, Hatch, useHatchId, Waiting } from "./figure";
import { Page } from "./Page";
import { sealStrokes } from "./Seal";

const ID = "tu-ficha", EXAMPLE = 1990;
/** The years in the texts (docs/DECISIONS.md, Years to compare). */
const OLD = 1940, NEW = 1980, REGISTER = 1960;

interface Files { f01: F01; f03: F03; f05: F05; f07: F07; born: Born }
/** Everything the card says about one birth year. Values it doesn't have are null and shown as missing. */
interface Facts {
  tfr: number | null; births: number | null; median: number | null;
  /** Family sizes once their childbearing years are over; before that, only whether they have children. */
  sizes: number[] | null; age: number | null; none: number | null; children: number | null; modelled: boolean;
}

/** What is known of women born in `year`. With `age`, as they were at that age. */
export function facts({ f01, f03, f05, f07, born }: Files, year: number, age?: number): Facts {
  const of = <X,>(years: number[], list: readonly X[], y = year): X | null => list[years.indexOf(y)] ?? null;
  const calendar = { tfr: of(f01.year, f01.tfr), births: of(f01.year, f01.births), median: of(f03.year, f03.percentiles.first.p50) };
  const row = of(f05.year, f05.women);
  if (row && age === undefined) return { ...calendar, sizes: row, age: null, none: row[0], children: of(f05.year, f05.ccf), modelled: of(f05.year, f05.kind) === "modelled" };
  const none = of(f07.year, f07.childless), so = of(born.year, born.children);
  if (!none || !so) return { ...calendar, sizes: null, age: null, none: null, children: null, modelled: false };
  const at = Math.min(age ?? Infinity, f07.first_age + none.length - 1, born.first_age + so.length - 1);
  return { ...calendar, sizes: null, age: at, none: Math.round(none[at - f07.first_age]), children: so[at - born.first_age], modelled: f07.kind === "modelled" };
}

/** Whom the reader's year is compared with: women born in 1940 once their families are complete, and in 1960 before that. */
export const compareWith = (year: number, f05: F05) => (f05.year.includes(year) ? (year === OLD ? NEW : OLD) : REGISTER);

/** Closing card: the reader's birth year and women born that year, to keep or share. */
export function YourYear() {
  const t = useT().card, [reader] = useReader();
  const f01 = useFigure<F01>("f01"), f03 = useFigure<F03>("f03"), f05 = useFigure<F05>("f05"), f07 = useFigure<F07>("f07"), born = useFigure<Born>("born");
  const all = [f01, f03, f05, f07, born], ready = all.every((f) => f.data);
  return (
    <article className="figure your-year" id={ID} data-chart="card">
      <FigureHead title={t.title} dek={t.dek} />
      <BirthYear brief />
      {ready ? <Body files={{ f01: f01.data!, f03: f03.data!, f05: f05.data!, f07: f07.data!, born: born.data! }} year={reader ?? EXAMPLE} example={!reader} />
        : <Waiting failed={all.some((f) => f.failed)} />}
    </article>
  );
}

function Body({ files, year, example }: { files: Files; year: number; example: boolean }) {
  const all = useT(), t = all.card, lang = useLang();
  const mine = facts(files, year), other = compareWith(year, files.f05), then = facts(files, other, mine.age ?? undefined);
  const known = mine.none != null, kind = all.kind[mine.modelled || (known && then.modelled) ? "modelled" : "observed"];
  const when = mine.age ? t.atAge(mine.age) : t.completed;
  const rows = [
    [t.births, mine.births, then.births], [all.f01.csv[2], mine.tfr, then.tfr], [t.median, mine.median, then.median],
    [`${t.none}, ${when}`, mine.none, known ? then.none : null], [`${t.children}, ${when}`, mine.children, known ? then.children : null],
  ] as const;
  const digits = [0, 2, 1, 0, 2];
  return (
    <>
      <Card {...{ files, year, example, mine, then, other, kind }} />
      <ChartMenu file={`tu-anio-${year}`} image={cardPng}
        csv={() => [[t.measure, year, other], ...rows.map((r) => [...r])]}
        table={() => [[t.measure, String(year), String(other)], ...rows.map(([name, ...v], i) => [name, ...v.map((x) => (x == null ? null : num(x, lang, digits[i])))])]}
        meta={{ title: t.shareTitle(year), subtitle: "", source: "", section: ID }} />
      <p className="source"><strong>{kind}.</strong> {t.note} {all.source}: {t.source}</p>
    </>
  );
}

/** Three by four, with type large enough to read on a phone. */
const W = 420, H = 560, LEFT = 27, RIGHT = W - 27, SEAL = 306, MIDDLE = 306;

function Card({ files, year, example, mine, then, other, kind }: { files: Files; year: number; example: boolean; mine: Facts; then: Facts; other: number; kind: string }) {
  const all = useT(), t = all.card, lang = useLang(), id = useHatchId();
  const v = (x: number | null, digits: number) => (x == null ? "–" : num(x, lang, digits));
  const known = mine.none != null, when = mine.age ? t.atAge(mine.age) : t.completed, hatch = mine.modelled ? id : undefined;
  // From the largest family to none, as in the hundred women.
  const pages: (number | "some" | "blank")[] = mine.sizes ? [3, 2, 1, 0].flatMap((k) => Array<number>(mine.sizes![k]).fill(k))
    : known ? [...Array<"some">(100 - mine.none!).fill("some"), ...Array<number>(mine.none!).fill(0)] : Array<"blank">(100).fill("blank");
  const keys: { k: number | "some"; label: string }[] = mine.sizes ? [3, 2, 1, 0].map((k) => ({ k, label: `${mine.sizes![k]} ${all.sizes[k].toLowerCase()}` }))
    : known ? [{ k: "some", label: `${100 - mine.none!} ${t.some}` }, { k: 0, label: `${mine.none} ${all.sizesIn[0]}` }] : [];
  const calendar = [mine.births == null ? t.before(files.f01.year[0]) : `${num(mine.births, lang)} ${t.births.toLowerCase()}`, ...(mine.median == null ? [] : [t.medianIn(num(mine.median, lang, 1))])];
  const label = [
    `${year}. ${mine.tfr == null ? "" : `${all.f01.tip(v(mine.tfr, 2))}. `}${calendar.join(". ")}.`,
    known ? `${t.hundred(year)}, ${when}: ${keys.map((x) => x.label).join(", ")}; ${t.children.toLowerCase()}, ${v(mine.children, 2)}. ${t.born(other)}: ${v(then.none, 0)} ${all.sizesIn[0]}; ${v(then.children, 2)}.` : `${t.hundred(year)}: ${t.early}.`,
  ].join(" ");
  const keyX = keys.map((_, i) => keys.slice(0, i).reduce((x, m) => x + 2 * halfWidth(m.label, 6.6) + 35, LEFT));
  return (
    <svg className="chart-svg card" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs><Hatch id={id} size={4.4} stripe={.9} paper="var(--panel)" /></defs>
      <rect className="card-paper" width={W} height={H} />
      <rect className="card-frame" x="10" y="10" width={W - 20} height={H - 20} /><rect className="card-line" x="14" y="14" width={W - 28} height={H - 28} />
      <text className="card-brand" x={LEFT} y="42">{all.title}</text>

      <g className="strokes" data-ready="true" transform={`translate(${SEAL} 128) scale(.385)`}>{sealStrokes(files.f03).map((d, i) => <path key={i} className={files.f03.year[i] === year ? "on" : undefined} d={d} />)}</g>
      <text className="card-number" x={SEAL} y="129" textAnchor="middle">{v(mine.tfr, 2)}</text>
      <text className="tick" textAnchor="middle">{(mine.tfr == null ? [all.noData] : wrap(t.children.toLowerCase(), 10)).map((s, i) => <tspan key={s} x={SEAL} y={145 + i * 13}>{s}</tspan>)}</text>

      <text className="axis-text" x={LEFT} y="72">{example ? t.example : t.yours}</text>
      <text className="card-year" x={LEFT - 3} y="138">{year}</text>
      <text className="name">{calendar.flatMap((s) => wrap(s, 24)).map((s, i) => <tspan key={s} x={LEFT} y={164 + i * 19}>{s}</tspan>)}</text>

      <path className="card-rule" d={`M${LEFT} 222H${RIGHT}`} />
      <text className="card-title" x={LEFT} y="250">{t.hundred(year)}</text>
      <text className="axis-text" x={LEFT} y="271">{known ? t.had(when) : t.early}</text>
      <g transform={`translate(${LEFT} 283) scale(.5945)`}>{pages.map((k, i) => <Page key={i} k={k} x={(i % 20) * 30.9} y={Math.floor(i / 20) * 36} hatch={hatch} />)}</g>
      {keys.map((m, i) => (
        <g key={m.label}><g transform={`translate(${keyX[i]} 399) scale(.5)`}><Page k={m.k} hatch={hatch} /></g><text className="card-key" x={keyX[i] + 18} y="412">{m.label}</text></g>
      ))}
      {known && <>
        <text className="axis-text" x={LEFT} y="442">{t.bornIn}</text><text className="label you" x={MIDDLE} y="442" textAnchor="end">{year}</text><text className="label quiet" x={RIGHT} y="442" textAnchor="end">{other}</text>
        {([[`${t.none}, ${t.of100}`, mine.none, then.none, 0], [t.children, mine.children, then.children, 2]] as const).map(([name, a, b, d], i) => (
          <g key={name}>
            <path className="grid" d={`M${LEFT} ${450 + i * 26}H${RIGHT}`} />
            <text className="name" x={LEFT} y={468 + i * 26}>{name}</text><text className="label" x={MIDDLE} y={468 + i * 26} textAnchor="end">{v(a, d)}</text><text className="name" x={RIGHT} y={468 + i * 26} textAnchor="end">{v(b, d)}</text>
          </g>
        ))}
      </>}
      <text className="card-foot" x={LEFT} y="518">{kind}. {all.source}: INE{year < files.f03.year[0] && year >= files.f01.year[0] ? t.andHfd : ""}.</text>
      <text className="card-address" x={LEFT} y="535">danielalmazan.com/los-ninios-pa-cuando</text>
    </svg>
  );
}

/** What the data can't say yet, and the way to the methodology. */
export function Unknowns() {
  const t = useT().unknown, lang = useLang();
  useLocationTick(); // the link keeps the birth year
  return (
    <article className="figure" id="lo-que-no-sabemos">
      <FigureHead title={t.title} dek={t.dek} />
      <dl className="unknowns">{t.items.map(([q, a]) => <div key={q}><dt>{q}</dt><dd>{a}</dd></div>)}</dl>
      <p className="more"><a href={pagePath("methods", lang) + yearQuery()}>{t.link}</a></p>
    </article>
  );
}
