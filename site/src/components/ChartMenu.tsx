import { useRef, useState } from "react";
import { useLang, useT } from "../i18n";
import { num } from "../lib/format";
import { chartPng, download, pageUrl, shareOrDownload, toCsv, type Row, type ShareMeta } from "../lib/share";

/** Row of actions under every figure: image, CSV, link to this view, and the data as a table. */
export function ChartMenu({ file, meta, csv, table, image = chartPng }: { file: string; meta: Omit<ShareMeta, "lang">; csv: () => Row[]; table: () => Row[]; image?: (svg: SVGSVGElement, meta: ShareMeta) => Promise<Blob | null> }) {
  const t = useT().actions, lang = useLang();
  const root = useRef<HTMLDivElement>(null);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false);
  const say = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  const run = (f: () => Promise<void>) => () => { f().catch(() => say(t.error)); };
  const name = `los-ninios-pa-cuando-${file}`;
  const share = run(async () => {
    const svg = root.current?.closest("[data-chart]")?.querySelector<SVGSVGElement>("svg.chart-svg");
    const blob = svg && await image(svg, { ...meta, lang });
    if (!blob) throw new Error("no image");
    if (await shareOrDownload(blob, `${name}.png`, meta.title, pageUrl(meta.section)) === "downloaded") say(t.saved);
  });
  const link = run(async () => { await navigator.clipboard.writeText(pageUrl(meta.section)); say(t.copied); });
  return (
    <div className="chart-menu" ref={root} role="group" aria-label={t.group}>
      <button type="button" onClick={share}>{t.share}</button>
      <button type="button" onClick={() => download(toCsv(csv()), `${name}.csv`)}>{t.csv}</button>
      <button type="button" onClick={link}>{t.link}</button>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{t.table}</button>
      <span className="said" role="status">{msg}</span>
      {open && <DataTable rows={table()} caption={meta.title} />}
    </div>
  );
}

/** The figure's data as text, for screen readers and for checking values. */
function DataTable({ rows: [head, ...body], caption }: { rows: Row[]; caption: string }) {
  const lang = useLang(), t = useT();
  const cell = (v: Row[number]) => (v == null ? t.noData : typeof v === "number" ? num(v, lang, Number.isInteger(v) ? 0 : 1) : v);
  return (
    <div className="table-wrap" tabIndex={0} role="region" aria-label={t.actions.table}>
      <table>
        <caption className="vh">{caption}</caption>
        <thead><tr>{head.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{body.map((r, i) => <tr key={i}>{r.map((c, j) => (j ? <td key={j}>{cell(c)}</td> : <th key={j} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}
