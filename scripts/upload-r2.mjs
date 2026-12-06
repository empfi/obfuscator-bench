// Uploads the output of build-report.mjs to the R2 bucket.
//   node scripts/upload-r2.mjs [dist-data dir] [bucket]
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const dir = process.argv[2] ?? "dist-data";
const bucket = process.argv[3] ?? "obf-bench";

const walk = (d) => readdirSync(d).flatMap((f) => (statSync(join(d, f)).isDirectory() ? walk(join(d, f)) : [join(d, f)]));
const files = walk(dir);
const type = (f) => (f.endsWith(".json") ? "application/json" : "text/plain; charset=utf-8");

for (const [i, file] of files.entries()) {
  const key = relative(dir, file).split(sep).join("/");
  const cache = key.endsWith("bench.json") || key.includes("/reports/") ? "public, max-age=60" : "public, max-age=3600";
  execFileSync("npx", ["wrangler", "r2", "object", "put", `${bucket}/${key}`, `--file="${file}"`, `--content-type="${type(file)}"`, `--cache-control="${cache}"`, "--remote"], { stdio: "pipe", shell: true });
  console.log(`${String(i + 1).padStart(2)}/${files.length} ${key}`);
}
