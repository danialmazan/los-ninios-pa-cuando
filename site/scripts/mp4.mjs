// Puts H.264 frames, already encoded, in a plain MP4 file: one silent video track at a constant frame rate,
// with the index at the start so that it plays while it loads (ISO/IEC 14496-12 and 14496-15).
const u16 = (...v) => { const b = Buffer.alloc(v.length * 2); v.forEach((x, i) => b.writeUInt16BE(x, i * 2)); return b; };
const u32 = (...v) => { const b = Buffer.alloc(v.length * 4); v.forEach((x, i) => b.writeUInt32BE(x >>> 0, i * 4)); return b; };
const box = (type, ...parts) => { const body = Buffer.concat(parts); return Buffer.concat([u32(body.length + 8), Buffer.from(type, "latin1"), body]); };
const MATRIX = u32(0x10000, 0, 0, 0, 0x10000, 0, 0, 0, 0x40000000);

/** @param {{ width: number, height: number, fps: number, config: Buffer, samples: { key: boolean, data: Buffer }[] }} video */
export function mp4({ width, height, fps, config, samples }) {
  const n = samples.length, scale = 1000 * fps, step = 1000, length = n * step;
  const keys = samples.flatMap((s, i) => (s.key ? [i + 1] : []));
  const entry = box("avc1", Buffer.alloc(6), u16(1), Buffer.alloc(16), u16(width, height), u32(0x480000, 0x480000, 0), u16(1), Buffer.alloc(32), u16(24, 0xffff),
    box("avcC", config), box("colr", Buffer.from("nclx"), u16(1, 1, 1), Buffer.from([0])));
  const moov = (offset) => box("moov",
    box("mvhd", u32(0, 0, 0, scale, length, 0x10000), u16(0x100, 0), u32(0, 0), MATRIX, u32(0, 0, 0, 0, 0, 0, 2)),
    box("trak",
      box("tkhd", u32(3, 0, 0, 1, 0, length, 0, 0), u16(0, 0, 0, 0), MATRIX, u32(width * 65536, height * 65536)),
      box("mdia",
        box("mdhd", u32(0, 0, 0, scale, length), u16(0x55c4, 0)),
        box("hdlr", u32(0, 0), Buffer.from("vide"), u32(0, 0, 0), Buffer.from("video\0")),
        box("minf", box("vmhd", u32(1), u16(0, 0, 0, 0)), box("dinf", box("dref", u32(0, 1), box("url ", u32(1)))),
          box("stbl",
            box("stsd", u32(0, 1), entry),
            box("stts", u32(0, 1, n, step)),
            box("stss", u32(0, keys.length, ...keys)),
            box("stsc", u32(0, 1, 1, n, 1)),
            box("stsz", u32(0, 0, n, ...samples.map((s) => s.data.length))),
            box("stco", u32(0, 1, offset)))))));
  const ftyp = box("ftyp", Buffer.from("isom"), u32(0x200), Buffer.from("isomiso2avc1mp41"));
  const offset = ftyp.length + moov(0).length + 8;
  return Buffer.concat([ftyp, moov(offset), box("mdat", ...samples.map((s) => s.data))]);
}
