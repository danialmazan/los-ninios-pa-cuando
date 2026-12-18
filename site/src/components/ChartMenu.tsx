import { useEffect, useId, useRef, useState } from "react";
import { useLang, useT } from "../i18n";
import { usePopup } from "../lib/hooks";
import { num } from "../lib/format";
import { chartPng, download, pageUrl, shareImage, toCsv, type Row, type ShareMeta } from "../lib/share";
import { Rich } from "./Mark";

const Chevron = () => <svg className="chevron" viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5L6 6l4.5-4.5" fill="none" stroke="currentColor" strokeWidth="2" /></svg>;

/** The one row under every figure. On the left, "about this chart": whether the data are observed or modelled, the notes,
 *  the source and the table. On the right, a share button with four choices. */
export function ChartMenu({ about, more, file, meta, csv, table, image = chartPng }: {
  about: React.ReactNode; more?: { title: string; text: string[] }; file: string; meta: Omit<ShareMeta, "lang">; csv: () => Row[]; table: () => Row[]; image?: (svg: SVGSVGElement, meta: ShareMeta) => Promise<Blob | null>;
}) {
  const t = useT().actions, lang = useLang(), id = useId();
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLUListElement>(null);
  const [msg, setMsg] = useState("");
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState(false);
  const share = usePopup<HTMLDivElement>();
  useEffect(() => { if (share.open) list.current?.scrollIntoView({ block: "nearest" }); }, [share.open]); // near the bottom of the screen
  const say = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 2500); };
  const name = `los-ninios-pa-cuando-${file}`, link = () => pageUrl(meta.section);
  const png = async () => {
    const svg = root.current?.closest("[data-chart]")?.querySelector<SVGSVGElement>("svg.chart-svg");
    const blob = svg && await image(svg, { ...meta, lang });
    if (!blob) throw new Error("no image");
    return blob;
  };
  const choices: [string, () => Promise<void> | void][] = [
    [t.share, async () => { if (await shareImage(png, `${name}.png`, meta.title, link()) === "copied") say(t.copied); }],
    [t.png, async () => { download(await png(), `${name}.png`); say(t.saved); }],
    [t.csv, () => download(toCsv(csv()), `${name}.csv`)],
    [t.link, async () => { await navigator.clipboard.writeText(link()); say(t.copied); }],
  ];
  const choose = (f: () => Promise<void> | void) => async () => {
    share.close();
    try { await f(); } catch { say(t.error); }
  };
  return (
    <div className="chart-menu" ref={root}>
      <div className="chart-row">
        <button type="button" className="mini" aria-expanded={open} aria-controls={`${id}a`} onClick={() => setOpen(!open)}>{t.about}<Chevron /></button>
        <span className="said" role="status">{msg}</span>
        <div className="share" ref={share.box} onBlur={share.onBlur}>
          <button type="button" className="mini icon" ref={share.button} aria-expanded={share.open} aria-controls={`${id}s`} aria-label={t.share} title={t.share} onClick={share.toggle}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M15 4L5 10l10 6" fill="none" stroke="currentColor" strokeWidth="1.8" /><g fill="currentColor"><circle cx="15" cy="4" r="2.8" /><circle cx="5" cy="10" r="2.8" /><circle cx="15" cy="16" r="2.8" /></g></svg>
          </button>
          <ul id={`${id}s`} ref={list} hidden={!share.open}>{choices.map(([label, f]) => <li key={label}><button type="button" onClick={choose(f)}>{label}</button></li>)}</ul>
        </div>
      </div>
      <div className="about" id={`${id}a`} hidden={!open}>
        <p className="source">{about}</p>
        {more && <div className="source"><p><strong>{more.title}</strong></p>{more.text.map((p) => <p key={p}><Rich text={p} /></p>)}</div>}
        <button type="button" className="mini" aria-expanded={rows} onClick={() => setRows(!rows)}>{t.table}<Chevron /></button>
        {open && rows && <DataTable rows={table()} caption={meta.title} />}
      </div>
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
