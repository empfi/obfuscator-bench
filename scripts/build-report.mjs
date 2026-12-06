// Turns a judge run (all-results.json + the graded sample files) into the files the site reads from R2.
//
//   node scripts/build-report.mjs <all-results.json> <graded-samples dir> [out dir]
//
// Output (upload the whole folder to the bucket root):
//   roblox/bench.json             ranking + per-axis scores
//   roblox/reports/<id>.json      the judge's full report for one obfuscator
//   roblox/samples/<id>/<file>    the obfuscated samples that were judged
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, join, resolve } from "node:path";

const [resultsPath, samplesDir, outArg] = process.argv.slice(2);
if (!resultsPath || !samplesDir) {
  console.error("usage: node scripts/build-report.mjs <all-results.json> <graded-samples dir> [out dir]");
  process.exit(1);
}

const out = resolve(outArg ?? "dist-data");
const category = "roblox";
const results = JSON.parse(readFileSync(resultsPath, "utf8"));
const existing = JSON.parse(readFileSync("public/bench.json", "utf8")).entries;

const norm = (s) => String(s ?? "").toLowerCase().replace(/^v(?=\d)/, "").replace(/[^a-z0-9]/g, "").replace(/v(?=\d)/g, "");
const key = (name, version) => norm(`${name}${version ?? ""}`);
const known = new Map(existing.map((e) => [key(e.name, e.version), e]));

const REFERRAL = "https://centurion.best/upgrade?ref=luaprotect";
const LINKS = {
  luraph: "https://lura.ph",
  wynfuscate: "https://wynfuscate.com/",
  moonveil: "https://moonveil.cc/",
  luaobfuscator: "https://luaobfuscator.com/",
  ironbrew: "https://ironbrew1.com/",
  ironbrew3: "https://github.com/Herrtt/ironbrew3",
  prometheus: "https://github.com/prometheus-lua/Prometheus",
  centurion: REFERRAL,
};
const linkFor = (name) => LINKS[String(name).toLowerCase().replace(/[^a-z0-9]/g, "")];

const AXES = ["speed", "protection", "anti_tamper", "vm_strength", "tooling", "variety"];
const round = (n, d = 1) => Math.round(n * 10 ** d) / 10 ** d;
const avg = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const dirs = new Map(readdirSync(samplesDir).map((d) => [d.toLowerCase(), d]));
const entries = [];

mkdirSync(join(out, category, "reports"), { recursive: true });

for (const o of results.obfuscators) {
  const prior = known.get(key(o.name, o.version)) ?? known.get(key(`${o.name} ${o.version}`, ""));
  const name = prior?.name ?? o.name;
  const version = prior?.version ?? o.version ?? "";
  const id = prior?.id ?? slug(`${name} ${version}`);
  const folder = dirs.get(`${o.name} ${o.version}`.trim().toLowerCase());
  const files = folder ? readdirSync(join(samplesDir, folder)) : [];
  const score = round(o.mean.lower, 1);

  const samples = o.samples.map((s) => {
    const file = basename(s.file);
    const layer = file.replace(/\.lua$/, ".layer.lua");
    const copy = (f) => {
      if (!folder || !files.includes(f)) return null;
      mkdirSync(join(out, category, "samples", id), { recursive: true });
      copyFileSync(join(samplesDir, folder, f), join(out, category, "samples", id, f));
      return { file: f, bytes: statSync(join(samplesDir, folder, f)).size };
    };
    const main = copy(file);
    const layerFile = copy(layer);
    return {
      name: s.name,
      file,
      bytes: main?.bytes ?? 0,
      layer: layerFile ? layer : undefined,
      sha256: s.sha256,
      overall: s.overall,
      axes: s.axes,
      axisReasons: s.axis_reasons,
      compile: s.compile,
      speed: s.speed,
      exposed: s.exposed,
      checklist: s.checklist,
    };
  });

  const report = {
    id,
    category,
    name,
    version,
    rank: o.rank,
    score,
    createdAt: o.created_at,
    rubric: o.rubric_version,
    benchmark: o.benchmark,
    platform: o.platform,
    judge: o.judge,
    axes: Object.fromEntries(AXES.map((a) => [a, round(o.axes[a], 1)])),
    mutation: o.mutation,
    problems: o.problems,
    samples,
  };
  writeFileSync(join(out, category, "reports", `${id}.json`), JSON.stringify(report));

  const slowdowns = samples.map((s) => s.speed?.slowdown).filter((n) => typeof n === "number");
  const handlers = samples.map((s) => s.speed?.handlers).filter((n) => typeof n === "number");
  const apps = samples.filter((s) => s.checklist.recovery?.scope === "application").length;
  const stats = [
    { label: "Samples judged", value: String(samples.length) },
    { label: "Programs recovered", value: `${apps} of ${samples.length}` },
  ];
  if (slowdowns.length) stats.push({ label: "Runtime slowdown", value: `${round(avg(slowdowns), 0)}x` });
  if (handlers.length) stats.push({ label: "VM handlers", value: String(round(avg(handlers), 0)) });

  const entry = {
    id,
    name,
    version,
    kind: prior?.kind ?? "Paid",
    score,
    ...(linkFor(name) ? { url: linkFor(name) } : {}),
    ...(linkFor(name) === REFERRAL ? { referral: true } : {}),
    details: {
      scores: {
        speed: round(o.axes.speed, 1),
        protection: round(o.axes.protection, 1),
        antitamper: round(o.axes.anti_tamper, 1),
        vm: round(o.axes.vm_strength, 1),
        tooling: round(o.axes.tooling, 1),
        variety: round(o.axes.variety, 1),
      },
      stats,
    },
    report: true,
  };
  entries.push(entry);
  console.log(`${String(o.rank).padStart(2)} ${id.padEnd(20)} ${score}  ${samples.length} samples${folder ? "" : "  (no sample folder)"}`);
}

entries.sort((a, b) => b.score - a.score);
const bench = { updated: results.obfuscators[0].created_at.slice(0, 10), rubric: results.rubric_version, entries };
const json = JSON.stringify(bench, null, 2) + "\n";
writeFileSync(join(out, category, "bench.json"), json);
if (existsSync("public")) writeFileSync("public/bench.json", json);
console.log(`\nwrote ${entries.length} entries to ${join(out, category)}`);
