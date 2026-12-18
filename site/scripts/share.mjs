// Draws the posts for LinkedIn and X from the web exports: the seal going through the years, with the
// children per woman of each one. Saved in ../exports/share/ (git ignores it) for each language, 1080×1350 (4:5):
//   los-ninios-pa-cuando-es.mp4    H.264, no sound (best for both networks)
//   los-ninios-pa-cuando-es.gif    the same, smaller and with one frame per year
//   los-ninios-pa-cuando-es.png    a still at double size, also the first frame of the video
// Usage: npm run share   (after the pipeline, whenever the latest year changes; needs python3 with Pillow for the GIF)
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { chromium } from "@playwright/test";
import { f01, f03, FONTS, loadFonts, site, strokes, tokens } from "./seal.mjs";
import { mp4 } from "./mp4.mjs";

const W = 1080, H = 1350, FPS = 30;
// The light theme of src/styles.css, the one the site opens in: --bg, --guil, --ink, --muted and --flash.
const C = { bg: "#E4EDE8", guil: "#8FB0A8", ink: "#14213F", muted: "#475670", flash: "#1C6A5A" };
const TEXT = {
  es: { title: "¿Y los niños pa’ cuándo?", sub: "La fecundidad en España, en gráficos interactivos", unit: "hijos por mujer", since: (v, y) => `${v} en ${y}`,
    key: ["Cada trazo es un año: cuanto más sobresale,", "más hijos se tienen a esa edad"], source: "Datos: INE" },
  en: { title: "¿Y los niños pa’ cuándo?", sub: "Fertility in Spain, in interactive charts", unit: "children per woman", since: (v, y) => `${v} in ${y}`,
    key: ["Each line is a year: the further out it goes,", "the more children women have at that age"], source: "Data: INE (Spanish statistics office)" },
};
const ADDRESS = "danielalmazan.com/los-ninios-pa-cuando";

const rgb = (hex) => [1, 3, 5].map((k) => parseInt(hex.slice(k, k + 2), 16));
const last = strokes.length - 1;
const value = (i, lang) => new Intl.NumberFormat(lang === "es" ? "es-ES" : "en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(f01.tfr[f01.year.indexOf(f03.year[i])]);
if (value(last, "es") !== tokens.tfr_latest.es) throw new Error("the last year of the seal isn't the latest children per woman");

// Seconds on each year: the finished seal, back to the first year, forward one by one, and the finished seal again.
const steps = [{ i: last, s: 1 }];
for (let i = last - 3; i > 0; i -= 3) steps.push({ i, s: 1 / FPS });
steps.push({ i: 0, s: 0.6, on: true });
for (let i = 1; i <= last; i++) steps.push({ i, s: 0.1, on: true });
steps.push({ i: last, s: 2.4 });

/** In the page: draws the seal up to the year `i`, with that year's stroke lit if `on`, and the first year's number (`since`) under the latest one. */
function setUp({ W, H, C, strokes }) {
  const paths = strokes.map((d) => new Path2D(d)), S = 1.72, CY = 672;
  window.draw = (g, k, { i, on, year, value, since, text, address }) => {
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = C.bg; g.fillRect(0, 0, W, H);
    g.textAlign = "center"; g.fontVariantNumeric = "lining-nums";
    const write = (s, y, font, color, spacing = "0px") => { g.font = font; g.fillStyle = color; g.letterSpacing = spacing; g.fillText(s, W / 2, y); };
    write(text.title, 140, "600 92px D", C.ink, "-1px");
    write(text.sub, 206, "400 39px B", C.muted);
    g.save(); g.translate(W / 2, CY); g.scale(S, S); g.lineJoin = "round";
    g.strokeStyle = C.guil; g.lineWidth = 0.62;
    for (let j = 0; j <= i; j++) g.stroke(paths[j]);
    if (on) { g.strokeStyle = C.flash; g.lineWidth = 2.6; g.stroke(paths[i]); }
    g.restore();
    write(String(year), CY - 92, "600 62px D", C.flash); // the green of the lit stroke: the fine lines' own is too pale for words
    write(value, CY + 50, "600 176px D", C.ink, "-3px");
    write(text.unit, CY + 112, "500 37px B", C.ink);
    if (since) write(since, CY + 164, "600 38px D", C.muted);
    write(text.key[0], 1138, "400 33px B", C.muted);
    write(text.key[1], 1180, "400 33px B", C.muted);
    write(address, 1254, "600 41px B", C.ink);
    write(text.source, 1304, "400 27px B", C.muted);
  };
  window.canvas = (k) => { const c = document.createElement("canvas"); c.width = W * k; c.height = H * k; return c; };
  window.png = (k, frame) => { const c = window.canvas(k); window.draw(c.getContext("2d"), k, frame); return c.toDataURL("image/png").split(",")[1]; };
  /** Encodes the frames as H.264 and returns them with the decoder's settings, both in base64. */
  window.encode = async (frames, fps) => {
    const b64 = (u8) => { let s = ""; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s); };
    const out = { samples: [], times: [], config: null }; let failed = null;
    const encoder = new VideoEncoder({ error: (e) => { failed = e; }, output: (chunk, meta) => {
      const u8 = new Uint8Array(chunk.byteLength); chunk.copyTo(u8);
      out.samples.push({ data: b64(u8), key: chunk.type === "key" }); out.times.push(chunk.timestamp);
      if (meta?.decoderConfig?.description) out.config = b64(new Uint8Array(meta.decoderConfig.description));
    } });
    encoder.configure({ codec: "avc1.640028", width: W, height: H + (H % 2), bitrate: 8e6, framerate: fps, avc: { format: "avc" }, latencyMode: "quality" });
    const c = window.canvas(1), g = c.getContext("2d", { willReadFrequently: true });
    let n = 0;
    for (const { frame, count } of frames) {
      window.draw(g, 1, frame);
      for (let j = 0; j < count; j++, n++) {
        const f = new VideoFrame(c, { timestamp: Math.round((n * 1e6) / fps), duration: Math.round(1e6 / fps) });
        encoder.encode(f, { keyFrame: n % 60 === 0 }); f.close();
        if (encoder.encodeQueueSize > 8) await new Promise((r) => setTimeout(r, 5));
      }
    }
    await encoder.flush();
    if (failed) throw failed;
    if (out.times.some((t, i) => i && t <= out.times[i - 1])) throw new Error("the encoder reordered the frames, and mp4.mjs expects them in order");
    return out;
  };
}

const out = `${site}../exports/share/`, slug = "los-ninios-pa-cuando";
mkdirSync(out, { recursive: true });
const tmp = mkdtempSync(`${tmpdir()}/ninos-share-`);
const browser = await chromium.launch({ channel: "chrome" });

/** Pillow makes the GIF: one palette for all the frames, the inks in twelve steps from the background, so the fine lines don't flicker. */
const GIF = `
import json, sys
from PIL import Image
spec = json.load(open(sys.argv[1]))
frames = [Image.open(f).convert("RGB").resize((720, 900), Image.Resampling.LANCZOS) for f in spec["files"]]
bg, tones = spec["bg"], []
for c in spec["inks"]:
    tones += [round(b + (v - b) * k / 12) for k in range(1, 13) for b, v in zip(bg, c)]
palette = Image.new("P", (1, 1)); palette.putpalette(bg + tones)
frames = [f.quantize(palette=palette, dither=Image.Dither.NONE) for f in frames]
frames[0].save(spec["out"], save_all=True, append_images=frames[1:], duration=spec["ms"], loop=0, optimize=False, disposal=1)
`;

await Promise.all(["es", "en"].map(async (lang) => {
  const page = await browser.newPage();
  // Video encoding needs a secure address; this one is answered here and never leaves the computer.
  await page.route("https://share.invalid/", (r) => r.fulfill({ contentType: "text/html", body: `<!doctype html><meta charset="utf-8"><style>${FONTS}</style>` }));
  await page.goto("https://share.invalid/");
  await loadFonts(page);
  await page.evaluate(setUp, { W, H, C, strokes });
  const frame = ({ i, on = false }) => ({ i, on, year: f03.year[i], value: value(i, lang), since: i === last && !on ? TEXT[lang].since(value(0, lang), f03.year[0]) : null,
    text: { ...TEXT[lang], since: null }, address: ADDRESS });
  const save = (name, b64) => writeFileSync(name, Buffer.from(b64, "base64"));

  save(`${out}${slug}-${lang}.png`, await page.evaluate((f) => window.png(2, f), frame({ i: last })));

  const { samples, config } = await page.evaluate(([f, fps]) => window.encode(f, fps), [steps.map((s) => ({ frame: frame(s), count: Math.round(s.s * FPS) })), FPS]);
  writeFileSync(`${out}${slug}-${lang}.mp4`, mp4({ width: W, height: H, fps: FPS, config: Buffer.from(config, "base64"), samples: samples.map((s) => ({ key: s.key, data: Buffer.from(s.data, "base64") })) }));

  // GIFs can't go faster than one frame every 20 ms: the way back is drawn every other step.
  const gif = steps.filter((s, n) => s.s >= 0.1 || n % 2 === 0), files = [];
  for (const [n, s] of gif.entries()) { const f = `${tmp}/${lang}-${String(n).padStart(3, "0")}.png`; save(f, await page.evaluate((x) => window.png(1, x), frame(s))); files.push(f); }
  writeFileSync(`${tmp}/${lang}.json`, JSON.stringify({ files, bg: rgb(C.bg), inks: [C.guil, C.ink, C.muted, C.flash].map(rgb), ms: gif.map((s) => Math.max(60, Math.round(s.s * 1000))), out: `${out}${slug}-${lang}.gif` }));
  execFileSync("python3", ["-c", GIF, `${tmp}/${lang}.json`], { stdio: "inherit" });
  console.log(`ok ../exports/share/${slug}-${lang}.{png,mp4,gif}`);
}));
await browser.close();
rmSync(tmp, { recursive: true });
