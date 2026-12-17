import methods from "@exports/meta/methods.json";
import { surveyYears, useFigure, type F05 } from "../data";
import { LangCtx, useLang, useT, type Lang } from "../i18n";
import { num } from "../lib/format";
import { pagePath, yearQuery } from "../lib/paths";
import { METHODS, type Block, type Numbers } from "../methods";
import { Waiting } from "./figure";
import { Footer } from "./Footer";
import { Header } from "./Header";
import { Rich } from "./Mark";

const { checks, backtest, first_birth_factor: factor, sources } = methods;

/** The numbers of the texts, from the pipeline's checks (meta/methods.json). */
export function methodNumbers(lang: Lang): Numbers {
  const v = (x: number, digits = 0) => num(x, lang, digits), off = (row: number[], i: number) => Math.abs(row[i] - backtest.census[i]);
  // The fewest and the most women per birth year behind the survey levels, and the 95% interval of one year's share without children.
  const women = Object.values(methods.survey_women_per_year), few = Math.min(...women), many = Math.max(...women), none = backtest.adjusted[0] / 100;
  const margin = (n: number) => v(196 * Math.sqrt((none * (1 - none)) / n));
  return {
    surveyShares: v(checks.surveys.n), surveyDiff: v(checks.surveys.max_diff, 3),
    tfrYears: v(checks.children_per_woman.n), tfrDiff: v(checks.children_per_woman.max_diff, 3), ageYears: v(checks.mean_age.n), ageDiff: v(checks.mean_age.max_diff, 3),
    birthYears: v(checks.births.n), cohorts: v(checks.cohort.n), cohortDiff: v(checks.cohort.max_diff, 3),
    noneOff: v(off(backtest.adjusted, 0), 1), noneRaw: v(off(backtest.survey, 0), 1), threeOff: v(off(backtest.adjusted, 3), 1),
    womenFew: v(few), womenMany: v(many), marginLow: margin(many), marginHigh: margin(few),
    fewerMothers: v(100 * (1 - factor.mean), 1), surveyYears: v(checks.childless_35.n), surveyMean: v(checks.childless_35.mean_diff, 1), surveyMax: v(checks.childless_35.max_diff, 1),
    survey25Years: v(checks.childless_35_2025.n), survey25Mean: v(checks.childless_35_2025.mean_diff, 1), survey25Max: v(checks.childless_35_2025.max_diff, 1),
  };
}

export function Methodology({ lang }: { lang: Lang }) {
  const t = METHODS[lang], sections = t.sections(methodNumbers(lang));
  return (
    <LangCtx.Provider value={lang}>
      <Header lang={lang} page="methods" />
      <main className="methods">
        <div className="methods-head">
          <a className="jump back" href={pagePath("article", lang) + yearQuery()}><span aria-hidden="true">←</span>{t.back}</a>
          <h1>{t.title}</h1>
          <p className="lede">{t.dek}</p>
        </div>
        <nav className="contents" aria-label={t.contents}>
          <p aria-hidden="true">{t.contents}</p>
          <ul>{sections.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ul>
        </nav>
        <div className="methods-body">
          {sections.map((s) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-t`}>
              <h2 id={`${s.id}-t`}>{s.title}</h2>
              {s.blocks.map((b, i) => <Piece key={i} block={b} />)}
            </section>
          ))}
          <p className="more"><a href={pagePath("article", lang) + yearQuery()}>{t.back}</a></p>
        </div>
      </main>
      <Footer />
    </LangCtx.Provider>
  );
}

function Piece({ block }: { block: Block }) {
  if (typeof block === "string") return <p><Rich text={block} /></p>;
  if ("terms" in block) return <dl className="terms">{block.terms.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>;
  if ("points" in block) return <ul className="points">{block.points.map((p) => <li key={p}><Rich text={p} /></li>)}</ul>;
  const Table = TABLES[block.table];
  return <Table />;
}

function Grid({ caption, head, rows }: { caption: string; head: string[]; rows: React.ReactNode[][] }) {
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={caption}>
      <table>
        <caption className="vh">{caption}</caption>
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{c}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** One source per birth year, with its type, as in the hundred women. */
function Sources() {
  const all = useT(), t = METHODS[useLang()].sources, { data, failed } = useFigure<F05>("f05");
  if (!data) return <Waiting failed={failed} />;
  const starts = [data.year[0], ...data.source_changes, data.year[data.year.length - 1] + 1], label = (id: string) => {
    const years = surveyYears(id);
    return id.startsWith("census") ? t.census(years[0]) : t.adjusted(years);
  };
  const rows = starts.slice(0, -1).map((a, i) => { const at = data.year.indexOf(a); return [t.range(a, starts[i + 1] - 1), label(data.source[at]), all.kind[data.kind[at]]]; });
  return <div className="text-table"><Grid caption={t.head.join(", ")} head={t.head} rows={rows} /></div>;
}

function Adjusted() {
  const all = useT(), lang = useLang(), t = METHODS[lang].adjusted, { data, failed } = useFigure<F05>("f05");
  if (!data) return <Waiting failed={failed} />;
  const { year, share } = data.unadjusted;
  return <Grid caption={t.caption} head={[t.born, ...all.sizes]} rows={year.map((y, i) => [y, ...share[i].map((raw, k) => (
    <span className="adjusted">{num(raw, lang)} <span className="vh">{t.arrow} </span><span aria-hidden="true">→ </span><strong>{num(data.share[data.year.indexOf(y)][k], lang)}</strong></span>
  ))])} />;
}

function Backtest() {
  const all = useT(), lang = useLang(), t = METHODS[lang].backtest;
  return <Grid caption={t.caption} head={[t.source, ...all.sizes]} rows={[backtest.census, backtest.survey, backtest.adjusted].map((r, i) => [t.rows[i], ...r.map((x) => num(x, lang, 1))])} />;
}

function Checks() {
  const lang = useLang(), t = METHODS[lang].checks, n = methodNumbers(lang);
  const found = [[t.years(n.tfrYears), n.tfrDiff], [t.years(n.ageYears), t.ages(n.ageDiff)], [t.years(n.birthYears), checks.births.max_diff ? num(checks.births.max_diff, lang) : t.exact], [t.cohorts(n.cohorts), n.cohortDiff], [t.shares(n.surveyShares), t.points(n.surveyDiff)]];
  return <div className="text-table"><Grid caption={t.caption} head={t.head} rows={t.rows.map((r, i) => [r, ...found[i]])} /></div>;
}

/** Every source in the pipeline's lock file that a figure uses. */
function Files() {
  const lang = useLang(), t = METHODS[lang].files;
  const date = (d: string) => new Intl.DateTimeFormat(lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
  return (
    <ul className="files">
      {Object.entries(t.names).map(([group, [name, use]]) => {
        const s = sources.find((x) => x.group === group)!, hfd = group === "hfd_full";
        return (
          <li key={group}>
            <h3>{name}</h3>
            <p>{use}. {t.licences[hfd ? "CC" : group === "eurostat" ? "Eurostat" : "INE"]} {t.on(date(s.retrieved))}</p>
            {/* HFD files aren't passed on: readers are sent to its own site. */}
            {hfd ? <p lang="en"><span lang={lang}>{t.cite}</span> {s.citation} <a href="https://www.humanfertility.org/">humanfertility.org</a></p>
              : <p>{t.files} {s.urls.map((u) => <a key={u} href={encodeURI(u)}>{group === "eurostat" ? "demo_find" : u.split("/").pop()}</a>)}</p>}
          </li>
        );
      })}
    </ul>
  );
}

const TABLES = { sources: Sources, adjusted: Adjusted, backtest: Backtest, checks: Checks, files: Files };
