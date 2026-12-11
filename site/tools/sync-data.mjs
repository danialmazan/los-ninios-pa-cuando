// Copies exports/web/v1 into public/data/v1 before dev, test and build.
// Fails if a file doesn't match the manifest or is over its size budget.
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const here = dirname(fileURLToPath(import.meta.url));
const from = join(here, "../../exports/web/v1"), to = join(here, "../public/data/v1");
const manifest = JSON.parse(readFileSync(join(from, "manifest.json"), "utf8"));
rmSync(to, { recursive: true, force: true });
let total = 0;
for (const f of manifest.files) {
  const raw = readFileSync(join(from, f.path));
  if (createHash("sha256").update(raw).digest("hex") !== f.sha256) throw new Error(`${f.path} doesn't match the manifest: run targets::tar_make()`);
  const gz = gzipSync(raw).length;
  if (gz > f.budget_gzip) throw new Error(`${f.path} is over its size budget (${gz} bytes)`);
  total += gz;
  mkdirSync(dirname(join(to, f.path)), { recursive: true });
  cpSync(join(from, f.path), join(to, f.path));
}
if (total > manifest.budget_gzip_total) throw new Error("The data release is over its total size budget");
console.log(`Data copied: ${manifest.files.length} files, ${(total / 1024).toFixed(1)} KB gzip`);
