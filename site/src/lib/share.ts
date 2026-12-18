/** Exports: a branded PNG of the chart, a CSV of its data and a link to the current view.
 *  Adapted from A todo gasto. */
import bodyFont from "@fontsource-variable/commissioner/files/commissioner-latin-wght-normal.woff2?url";
import displayFont from "@fontsource-variable/ibarra-real-nova/files/ibarra-real-nova-latin-wght-normal.woff2?url";
import { T, type Lang } from "../i18n";

const BODY = '"Commissioner Variable", system-ui, sans-serif';
const DISPLAY = '"Ibarra Real Nova Variable", Georgia, serif';
const ORIGIN = "https://danielalmazan.com";
const PROPS = ["fill", "fill-opacity", "stroke", "stroke-width", "stroke-opacity", "stroke-dasharray", "stroke-linejoin", "stroke-linecap",
  "opacity", "paint-order", "font-size", "font-weight", "font-family", "font-variant-numeric", "letter-spacing", "visibility", "display"];

export type Row = (string | number | null)[];
export interface ShareMeta { title: string; subtitle: string; source: string; section: string; lang: Lang; legend?: { label: string; color: string }[] }

const fonts = new Map<string, Promise<string>>();
function asDataUrl(url: string) {
  if (!fonts.has(url)) fonts.set(url, fetch(url).then((r) => r.blob()).then((b) => new Promise<string>((ok) => {
    const fr = new FileReader(); fr.onload = () => ok(String(fr.result)); fr.readAsDataURL(b);
  })).catch(() => ""));
  return fonts.get(url)!;
}

function copyStyles(from: Element, to: Element) {
  const cs = getComputedStyle(from);
  to.setAttribute("style", PROPS.map((p) => `${p}:${cs.getPropertyValue(p)}`).join(";"));
  for (let i = 0; i < from.children.length; i++) copyStyles(from.children[i], to.children[i]);
}

/** Resolves a CSS colour such as "var(--k0)" with the current theme. */
function resolveColor(css: string): string {
  const el = document.createElement("span");
  el.style.color = css; el.style.display = "none";
  document.body.append(el);
  const c = getComputedStyle(el).color;
  el.remove();
  return c;
}

/** Stand-alone copy of the chart, with computed styles and fonts embedded. */
async function chartImage(svg: SVGSVGElement, w: number, h: number) {
  const copy = svg.cloneNode(true) as SVGSVGElement;
  copyStyles(svg, copy);
  copy.querySelectorAll(".cross").forEach((n) => n.remove());
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("width", String(w)); copy.setAttribute("height", String(h));
  const [body, display] = await Promise.all([asDataUrl(bodyFont), asDataUrl(displayFont)]);
  const style = document.createElementNS("http://www.w3.org/2000/svg", "style");
  style.textContent = `@font-face{font-family:"Commissioner Variable";font-weight:100 900;src:url(${body}) format("woff2")}@font-face{font-family:"Ibarra Real Nova Variable";font-weight:400 700;src:url(${display}) format("woff2")}`;
  copy.prepend(style);
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    await new Promise((ok, ko) => { img.onload = ok; img.onerror = ko; img.src = url; });
    return img;
  } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
}

function wrap(ctx: CanvasRenderingContext2D, font: string, text: string, max: number) {
  ctx.font = font;
  const out: string[] = []; let cur = "";
  for (const word of text.split(" ")) {
    const t = cur ? `${cur} ${word}` : word;
    if (cur && ctx.measureText(t).width > max) { out.push(cur); cur = word; } else cur = t;
  }
  return cur ? [...out, cur] : out;
}

export const pageUrl = (section: string) => `${ORIGIN}${location.pathname}${location.search}#${section}`;

/** PNG with the headline, what is shown, the chart, its key, the source and the address. */
export async function chartPng(svg: SVGSVGElement, m: ShareMeta): Promise<Blob | null> {
  await document.fonts?.ready;
  const r = svg.getBoundingClientRect(), w = Math.round(r.width), h = Math.round(r.height);
  const img = await chartImage(svg, w, h);
  const small = w < 600, pad = small ? 22 : 36, inner = Math.max(w, 340), W = inner + pad * 2, scale = 2;
  const css = getComputedStyle(document.documentElement), color = (v: string) => css.getPropertyValue(v).trim();
  const cv = document.createElement("canvas"), ctx = cv.getContext("2d")!;
  const titleFont = `600 ${small ? 27 : 36}px ${DISPLAY}`, titleLine = small ? 30 : 39, text = `400 14px ${BODY}`, smallText = `400 12px ${BODY}`;
  const title = wrap(ctx, titleFont, m.title, inner), sub = wrap(ctx, text, m.subtitle, inner), source = wrap(ctx, smallText, m.source, inner);
  // The address sits beside the site's name, or above the source where there's no room.
  const address = `danielalmazan.com${import.meta.env.BASE_URL.replace(/\/$/, "")}`, beside = inner >= 420;
  ctx.font = text;
  const keys: { label: string; color: string; x: number; row: number }[] = [];
  let x = 0, row = 0;
  for (const k of m.legend ?? []) {
    const kw = ctx.measureText(k.label).width + 40;
    if (x && x + kw > inner) { x = 0; row++; }
    keys.push({ label: k.label, color: resolveColor(k.color), x, row }); x += kw;
  }
  const keyH = keys.length ? (row + 1) * 24 + 12 : 0;
  const H = pad + title.length * titleLine + 8 + sub.length * 21 + 18 + h + keyH + 22 + 15 + 26 + (beside ? 0 : 19) + source.length * 17 + pad - 8;
  cv.width = W * scale; cv.height = Math.round(H * scale);
  ctx.scale(scale, scale);
  ctx.fillStyle = color("--bg"); ctx.fillRect(0, 0, W, H);
  ctx.textBaseline = "top";
  const write = (font: string, fill: string, lines: string[], lh: number, y: number) => { ctx.font = font; ctx.fillStyle = fill; lines.forEach((l, i) => ctx.fillText(l, pad, y + i * lh)); return y + lines.length * lh; };
  let y = write(titleFont, color("--ink"), title, titleLine, pad) + 8;
  y = write(text, color("--muted"), sub, 21, y) + 18;
  ctx.drawImage(img, pad, y, w, h); y += h;
  if (keys.length) {
    y += 12; ctx.font = text;
    for (const k of keys) {
      ctx.fillStyle = k.color; ctx.fillRect(pad + k.x, y + k.row * 24 + 1, 13, 15);
      ctx.fillStyle = color("--ink"); ctx.fillText(k.label, pad + k.x + 20, y + k.row * 24);
    }
    y += keyH - 12;
  }
  y += 22; ctx.fillStyle = color("--line"); ctx.fillRect(pad, y, inner, 1); y += 15;
  ctx.font = `600 18px ${DISPLAY}`; ctx.fillStyle = color("--ink"); ctx.fillText(T[m.lang].title, pad, y - 2);
  ctx.font = `600 13px ${BODY}`;
  if (beside) { ctx.textAlign = "right"; ctx.fillText(address, pad + inner, y + 1); ctx.textAlign = "left"; } else ctx.fillText(address, pad, y + 25);
  write(smallText, color("--muted"), source, 17, y + (beside ? 26 : 45));
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}

/** PNG of the closing card, which already has its own title and source: 1080 pixels wide, for a portrait post. */
export async function cardPng(svg: SVGSVGElement): Promise<Blob | null> {
  await document.fonts?.ready;
  const { width: w, height: h } = svg.viewBox.baseVal, scale = 1080 / w;
  const img = await chartImage(svg, w, h);
  const cv = document.createElement("canvas"); cv.width = w * scale; cv.height = h * scale;
  cv.getContext("2d")!.drawImage(img, 0, 0, w * scale, h * scale);
  return new Promise((ok) => cv.toBlob(ok, "image/png"));
}

export function download(blob: Blob, filename: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = filename;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/** Opens the system's share menu with the image, or with the link alone where images can't be shared.
 *  Browsers without that menu get the link copied. */
export async function shareImage(image: () => Promise<Blob>, filename: string, title: string, link: string): Promise<"shared" | "copied"> {
  const type = "image/png", can = (d: ShareData) => !!navigator.canShare?.(d), alone = { title, url: link };
  const files = can({ files: [new File([], filename, { type })] }) ? [new File([await image()], filename, { type })] : null;
  if (files || can(alone)) {
    try { await navigator.share(files ? { files, title, text: `${title} · ${link}` } : alone); return "shared"; }
    catch (e) { if ((e as Error).name === "AbortError") return "shared"; } // closed without choosing
  }
  await navigator.clipboard.writeText(link);
  return "copied";
}

/** CSV with commas and a BOM for Excel. Missing values stay empty, never zero. */
export function csvText(rows: Row[]): string {
  const cell = (v: Row[number]) => {
    if (v == null) return "";
    const s = typeof v === "string" && /^[=+\-@\t\r]/.test(v) ? `'${v}` : String(v); // no spreadsheet formulas
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return `﻿${rows.map((r) => r.map(cell).join(",")).join("\r\n")}\r\n`;
}
export const toCsv = (rows: Row[]) => new Blob([csvText(rows)], { type: "text/csv;charset=utf-8" });
