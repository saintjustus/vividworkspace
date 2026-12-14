#!/usr/bin/env node
// Mograph renderer: code-built shots (particles, instancing, 3D) rendered by Remotion + three.js and run through
// the same master, V4 and V5 steps as Figma shots. How-to: mograph/README.md.
//
//   node scripts/mograph.mjs list
//   node scripts/mograph.mjs check   <JOB_S##_Name_v###>                      V2m: lint, meta, spec, assets (no render)
//   node scripts/mograph.mjs still   <stem> --at <seconds>|--frame <n> [--width 1920]   one PNG to look at
//   node scripts/mograph.mjs contact <stem> [--width 1280]                      contact sheet of the checkpoints
//   node scripts/mograph.mjs preview <stem> [--width 1920]                      fast H.264 preview, rendered natively
//   node scripts/mograph.mjs render  <stem> [--size WxH] [--deliver] [--log] [--concurrency n]
//        V2m -> V3m determinism -> master (ProRes 4444) + review copy -> V3m master match -> V4 -> [V5] -> [ctx log]
// Options for every command: --clients <dir> (the Drive _clients library; else $VIVID_CLIENTS, else probed),
//   --gl angle|swangle|egl|... (default angle = GPU on Windows; swangle = CPU fallback).
//
// The shot lives in mograph/shots/<JOB>_S##_<ShortName>.jsx (no version in the file name; the version is the
// stem's _v###). Media: staged assets, stills and V3m frames under ~/MotionPipeline/mograph/<stem>/, renders in
// ~/MotionPipeline/renders/ (same as scripts/render.mjs). Nothing here writes media into the repo.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { resolveSpec, parseSize } from "./spec.mjs";
import { defaultDirs } from "./render.mjs";
import { makeReview, watermarkOn } from "./watermark.mjs";
import { v4check } from "./v4check.mjs";
import { deliver } from "./deliver.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SHOTS_DIR = path.join(repo, "mograph", "shots");
const LIB_DIR = path.join(repo, "mograph", "lib");
const STEM = /^([A-Z0-9]+)_S(\d{2,})_([A-Za-z0-9_]+)_v(\d{3})$/;
export const V3M = { maxTileRepeat: 2, maxTileMaster: 4, tile: 32 };

// ---------------------------------------------------------------- shots and meta
export function parseStem(stem) {
  const m = STEM.exec(stem);
  if (!m) throw new Error(`'${stem}' isn't JOB_S##_ShortName_v### (RULES.md)`);
  return { stem, job: m[1], shot: `S${m[2]}`, name: m[3], version: m[4], id: `${m[1]}_S${m[2]}_${m[3]}` };
}

export function listShots() {
  if (!fs.existsSync(SHOTS_DIR)) return [];
  return fs.readdirSync(SHOTS_DIR).filter((f) => /^[A-Z0-9]+_S\d{2,}_[A-Za-z0-9_]+\.jsx$/.test(f)).map((f) => f.slice(0, -4));
}

/** Evaluates a shot module in Node (esbuild, packages external) and returns its meta. */
export async function loadMeta(id) {
  const file = path.join(SHOTS_DIR, `${id}.jsx`);
  if (!fs.existsSync(file)) throw new Error(`no shot file ${path.relative(repo, file)} (have: ${listShots().join(", ") || "none"})`);
  const outfile = path.join(repo, "node_modules", ".cache", "mograph", `${id}.meta.mjs`);
  fs.mkdirSync(path.dirname(outfile), { recursive: true });
  // Only meta is needed: bundle a tiny entry that re-exports it, so the shot's React/three code is never run.
  await build({
    stdin: { contents: `export { meta } from ${JSON.stringify(file.replace(/\\/g, "/"))};`, resolveDir: repo, loader: "js" },
    bundle: true, platform: "node", format: "esm", outfile, packages: "external", logLevel: "silent",
    loader: { ".jsx": "jsx", ".js": "jsx" }, jsx: "automatic", treeShaking: true,
  });
  const mod = await import(pathToFileURL(outfile).href + `?t=${fs.statSync(outfile).mtimeMs}`);
  return { file, meta: mod.meta };
}

// ---------------------------------------------------------------- V2m: lint, meta, spec, assets
const FORBIDDEN = [
  [/\bMath\.random\s*\(/, "Math.random(): use rng(seed) / hash01() from mograph/lib/math.js"],
  [/\bDate\.now\s*\(|\bnew Date\s*\(/, "wall-clock time: derive everything from the frame (useT)"],
  [/\bperformance\.now\s*\(/, "performance.now(): derive everything from the frame (useT)"],
  [/\brequestAnimationFrame\s*\(|\bsetTimeout\s*\(|\bsetInterval\s*\(/, "timers: frames render out of order on parallel workers"],
  [/\buseFrame\s*\(/, "R3F useFrame: runs on R3F's clock; use useFrameLayout / useT"],
  [/\bnew\s+THREE\.Clock\b|\bClock\s*\(/, "THREE.Clock: derive everything from the frame"],
  [/\bfetch\s*\(\s*["'`]https?:/, "network fetch: declare files in meta.assets so they are staged"],
];
const stripComments = (src) => src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\])\/\/.*$/gm, "$1");

export function lint(files) {
  const issues = [];
  for (const f of files) {
    const src = stripComments(fs.readFileSync(f, "utf8"));
    src.split(/\r?\n/).forEach((line, i) => {
      for (const [re, why] of FORBIDDEN) if (re.test(line)) issues.push({ level: "BLOCK", where: `${path.relative(repo, f)}:${i + 1}`, why });
    });
  }
  return issues;
}

function checkMeta(meta, ids) {
  const issues = [];
  const B = (why) => issues.push({ level: "BLOCK", where: "meta", why });
  if (!meta) { B("the shot doesn't export `meta`"); return issues; }
  if (meta.job !== ids.job || meta.shot !== ids.shot || meta.name !== ids.name) B(`meta job/shot/name (${meta.job} ${meta.shot} ${meta.name}) must match the file name ${ids.id}`);
  if (!["A", "B"].includes(meta.owner)) B("meta.owner must be 'A' or 'B' (RULES.md 1: the owner edits the shot)");
  if (!meta.design || !(meta.design.width > 0 && meta.design.height > 0)) B("meta.design { width, height } is required");
  if (!(meta.fps > 0) || !(meta.seconds > 0)) B("meta.fps and meta.seconds are required");
  if (!Number.isFinite(meta.seed)) B("meta.seed (a number) is required: every random choice derives from it");
  if (!Array.isArray(meta.checkpoints) || meta.checkpoints.length < 3) B("meta.checkpoints: at least start, middle and end (seconds)");
  else for (const c of meta.checkpoints) if (!(c >= 0 && c < meta.seconds)) B(`checkpoint ${c} s is outside 0..${meta.seconds} s`);
  return issues;
}

function checkSpec(meta, ids, { size } = {}) {
  const issues = [];
  const spec = resolveSpec(ids.job, { size });
  if (!spec.width) Object.assign(spec, { width: meta.design.width, height: meta.design.height, source: spec.source === "default" ? "meta.design" : spec.source });
  if (spec.source === "jobs/specs.json" || spec.source === "--size") {
    const a = meta.design.width / meta.design.height, b = spec.width / spec.height;
    if (Math.abs(a / b - 1) > 0.002) issues.push({ level: "BLOCK", where: "spec", why: `design ${meta.design.width}x${meta.design.height} and master ${spec.width}x${spec.height} have different aspect ratios` });
  }
  if (spec.source === "jobs/specs.json" && spec.fps !== meta.fps) issues.push({ level: "BLOCK", where: "spec", why: `meta.fps ${meta.fps} but jobs/specs.json says ${spec.fps}` });
  if (spec.seconds && Math.abs(spec.seconds - meta.seconds) > 1e-6) issues.push({ level: "BLOCK", where: "spec", why: `meta.seconds ${meta.seconds} but jobs/specs.json says ${spec.seconds}` });
  if (spec.source === "meta.design") issues.push({ level: "WARN", where: "spec", why: `${ids.job} isn't in jobs/specs.json: rendering at the design size ${spec.width}x${spec.height} @ ${meta.fps} fps` });
  spec.fps = meta.fps;
  return { spec, issues };
}

// ---------------------------------------------------------------- assets
export function findClientsRoot(explicit) {
  const cands = [];
  if (explicit) cands.push(explicit);
  if (process.env.VIVID_CLIENTS) cands.push(process.env.VIVID_CLIENTS);
  if (process.platform === "win32") {
    for (const L of "GHIJKLMNOPQRSTUVWXYZDEF") {
      const sc = `${L}:/.shortcut-targets-by-id`;
      if (fs.existsSync(sc)) for (const id of fs.readdirSync(sc)) cands.push(path.join(sc, id, "VividWorkspace_Delivery", "_clients"));
      cands.push(`${L}:/My Drive/VividWorkspace_Delivery/_clients`);
    }
  }
  cands.push(path.join(os.homedir(), "MotionPipeline", "clients"));
  return cands.find((c) => { try { return fs.statSync(c).isDirectory(); } catch { return false; } }) || null;
}

function resolveSrc(src, clientsRoot) {
  if (src.startsWith("clients:")) {
    if (!clientsRoot) throw new Error(`asset ${src}: no _clients library found (pass --clients <dir> or set VIVID_CLIENTS)`);
    return path.join(clientsRoot, src.slice(8));
  }
  if (src.startsWith("media:")) return path.join(os.homedir(), "MotionPipeline", src.slice(6));
  if (path.isAbsolute(src)) return src;
  throw new Error(`asset ${src}: use clients:<CLIENT>/..., media:<path under ~/MotionPipeline> or an absolute path`);
}

function probeSize(file) {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", file], { encoding: "utf8" });
  if (r.status !== 0) return null;
  const [w, h] = r.stdout.trim().split(",").map(Number);
  return w && h ? [w, h] : null;
}

const IMG = /\.(png|jpe?g|webp)$/i;
/** Copies (and if asked, downsizes) every meta.assets file into <work>/public/assets/. Never upscales. */
export function stageAssets(meta, workDir, { clients } = {}) {
  const root = findClientsRoot(clients);
  const pub = path.join(workDir, "public");
  const dir = path.join(pub, "assets");
  fs.mkdirSync(dir, { recursive: true });
  const manifestFile = path.join(workDir, "stage.json");
  const prev = fs.existsSync(manifestFile) ? JSON.parse(fs.readFileSync(manifestFile, "utf8")) : {};
  const out = { root, assets: {}, props: {} }, issues = [];
  for (const [name, a0] of Object.entries(meta.assets || {})) {
    const a = typeof a0 === "string" ? { src: a0 } : a0;
    let src;
    try { src = resolveSrc(a.src, root); } catch (e) { issues.push({ level: "BLOCK", where: `asset ${name}`, why: e.message }); continue; }
    if (!fs.existsSync(src)) { issues.push({ level: "BLOCK", where: `asset ${name}`, why: `missing ${src}` }); continue; }
    const ext = path.extname(src).toLowerCase();
    const rel = `assets/${name}${ext}`, dst = path.join(pub, rel);
    const st = fs.statSync(src);
    const key = `${src}|${st.size}|${st.mtimeMs}|${a.maxPx || 0}`;
    const rec = { src: a.src, file: src, staged: rel, bytes: st.size };
    if (IMG.test(ext)) {
      const px = probeSize(src);
      rec.srcPx = px;
      let target = px;
      if (px && a.maxPx && Math.max(...px) > a.maxPx) {
        const k = a.maxPx / Math.max(...px);
        target = [Math.round(px[0] * k), Math.round(px[1] * k)];
      }
      if (prev.assets?.[name]?.key !== key || !fs.existsSync(dst)) {
        if (target && px && (target[0] !== px[0] || target[1] !== px[1])) {
          const q = ext === ".png" ? [] : ["-q:v", "2"];
          const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", src, "-vf", `scale=${target[0]}:${target[1]}:flags=lanczos`, ...q, dst], { encoding: "utf8" });
          if (r.status !== 0) { issues.push({ level: "BLOCK", where: `asset ${name}`, why: "ffmpeg resize failed: " + r.stderr.slice(0, 300) }); continue; }
        } else fs.copyFileSync(src, dst);
      }
      rec.stagedPx = target;
      if (a.screenPx && target && Math.max(...target) < a.screenPx) {
        issues.push({ level: "BLOCK", where: `asset ${name}`, why: `upscale: staged ${target.join("x")} but drawn up to ${a.screenPx} px (YES_NO N2 / never upscale): raise maxPx or use a bigger source` });
      }
      if (!a.screenPx) issues.push({ level: "WARN", where: `asset ${name}`, why: "image without screenPx: the upscale check can't run" });
    } else if (prev.assets?.[name]?.key !== key || !fs.existsSync(dst)) fs.copyFileSync(src, dst);
    rec.key = key;
    out.assets[name] = rec;
    out.props[name] = rel;
  }
  fs.writeFileSync(manifestFile, JSON.stringify({ assets: out.assets }, null, 2));
  return { ...out, publicDir: pub, issues };
}

export async function v2m(stem, { size, clients } = {}) {
  const ids = parseStem(stem);
  const { file, meta } = await loadMeta(ids.id);
  const libFiles = fs.readdirSync(LIB_DIR).map((f) => path.join(LIB_DIR, f));
  const issues = [...checkMeta(meta, ids), ...lint([file, ...libFiles])];
  const { spec, issues: si } = meta?.design ? checkSpec(meta, ids, { size }) : { spec: null, issues: [] };
  issues.push(...si);
  const work = workDir(stem);
  const stage = issues.some((i) => i.level === "BLOCK" && i.where === "meta") ? null : stageAssets(meta, work, { clients });
  if (stage) issues.push(...stage.issues);
  const blocks = issues.filter((i) => i.level === "BLOCK").length, warns = issues.filter((i) => i.level === "WARN").length;
  return { gate: "V2m", verdict: blocks ? "BLOCKED" : "READY", blocks, warns, issues, ids, meta, file, spec, stage, work };
}

export const workDir = (stem) => path.join(os.homedir(), "MotionPipeline", "mograph", stem);

// ---------------------------------------------------------------- Remotion plumbing
const chromium = (gl) => ({ gl: gl || process.env.VIVID_GL || "angle" });
async function prepare(pre, { width, height, gl } = {}) {
  const serveUrl = await bundle({ entryPoint: path.join(repo, "render", "mograph.jsx"), publicDir: pre.stage.publicDir, onProgress: () => {} });
  const inputProps = { shot: pre.ids.id, assets: pre.stage.props, width: width || pre.spec.width, height: height || pre.spec.height };
  const composition = await selectComposition({ serveUrl, id: "Mograph", inputProps, chromiumOptions: chromium(gl), timeoutInMilliseconds: 180000 });
  return { serveUrl, inputProps, composition, chromiumOptions: chromium(gl) };
}

const frameOf = (meta, s) => Math.min(Math.round(s * meta.fps), Math.round(meta.seconds * meta.fps) - 1);

async function stills(ctx, frames, outDir, { browser, tag = "" } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const files = {};
  for (const f of frames) {
    const output = path.join(outDir, `${tag}f${String(f).padStart(4, "0")}.png`);
    await renderStill({ ...ctx, frame: f, output, imageFormat: "png", overwrite: true, puppeteerInstance: browser, timeoutInMilliseconds: 180000 });
    files[f] = output;
  }
  return files;
}

// ---------------------------------------------------------------- image comparison
function rawFrames(input, { width, height, select = null }) {
  const args = ["-v", "error", "-i", input];
  if (select) args.push("-vf", `select='${select.map((n) => `eq(n\\,${n})`).join("+")}'`, "-fps_mode", "passthrough");
  args.push("-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1");
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", args);
    const chunks = []; let err = "";
    p.stdout.on("data", (d) => chunks.push(d)); p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => {
      const buf = Buffer.concat(chunks), size = width * height * 3;
      if (code !== 0 || buf.length < size) return reject(new Error(`ffmpeg decode of ${input} failed: ${err.slice(0, 500)}`));
      const out = []; for (let o = 0; o + size <= buf.length; o += size) out.push(buf.subarray(o, o + size));
      resolve(out);
    });
  });
}

/** Worst and mean 32 px tile mean-absolute RGB difference between two rgb24 frames. */
export function tileDiff(a, b, width, height, tile = V3M.tile) {
  let worst = 0, worstAt = [0, 0], sum = 0, n = 0;
  for (let ty = 0; ty < height; ty += tile) {
    for (let tx = 0; tx < width; tx += tile) {
      let d = 0, c = 0;
      for (let y = ty; y < Math.min(height, ty + tile); y++) {
        let o = (y * width + tx) * 3;
        for (let x = tx; x < Math.min(width, tx + tile); x++, o += 3) { d += Math.abs(a[o] - b[o]) + Math.abs(a[o + 1] - b[o + 1]) + Math.abs(a[o + 2] - b[o + 2]); c += 3; }
      }
      const m = d / c; sum += m; n++;
      if (m > worst) { worst = m; worstAt = [tx, ty]; }
    }
  }
  return { worst: +worst.toFixed(2), worstAt, mean: +(sum / n).toFixed(3) };
}

async function comparePngs(fa, fb, W, H) {
  const [[a], [b]] = await Promise.all([rawFrames(fa, { width: W, height: H }), rawFrames(fb, { width: W, height: H })]);
  return tileDiff(a, b, W, H);
}

// ---------------------------------------------------------------- V3m
/** Determinism: every checkpoint rendered twice, alone, in opposite orders and fresh browsers, must match. */
export async function v3mRepeat(pre, ctx, { log = () => {} } = {}) {
  const frames = [...new Set(pre.meta.checkpoints.map((s) => frameOf(pre.meta, s)))].sort((a, b) => a - b);
  const dir = path.join(pre.work, "v3m");
  const { width: W, height: H } = ctx.composition;
  const b1 = await openBrowser("chrome", { chromiumOptions: ctx.chromiumOptions });
  let A, B;
  try { log(`V3m pass A: ${frames.length} checkpoints, forward`); A = await stills(ctx, frames, path.join(dir, "A"), { browser: b1 }); }
  finally { await b1.close({ silent: true }); }
  const b2 = await openBrowser("chrome", { chromiumOptions: ctx.chromiumOptions });
  try { log("V3m pass B: reversed, fresh browser"); B = await stills(ctx, [...frames].reverse(), path.join(dir, "B"), { browser: b2 }); }
  finally { await b2.close({ silent: true }); }
  const checks = [];
  for (const f of frames) {
    const d = await comparePngs(A[f], B[f], W, H);
    checks.push({ frame: f, seconds: +(f / pre.meta.fps).toFixed(3), ...d, pass: d.worst <= V3M.maxTileRepeat });
  }
  const worst = checks.reduce((m, c) => (c.worst > m.worst ? c : m), checks[0]);
  return { gate: "V3m-repeat", verdict: checks.every((c) => c.pass) ? "PASS" : "FAIL", limit: V3M.maxTileRepeat, frames: checks, worst, stills: A, width: W, height: H };
}

/** Master match: the checkpoints decoded from the master must match the stills rendered alone. */
export async function v3mMaster(master, repeat) {
  const frames = repeat.frames.map((c) => c.frame);
  const W = repeat.width, H = repeat.height;
  const got = await rawFrames(master, { width: W, height: H, select: frames });
  const checks = [];
  for (let i = 0; i < frames.length; i++) {
    const [ref] = await rawFrames(repeat.stills[frames[i]], { width: W, height: H });
    const d = tileDiff(ref, got[i], W, H);
    checks.push({ frame: frames[i], ...d, pass: d.worst <= V3M.maxTileMaster });
  }
  const worst = checks.reduce((m, c) => (c.worst > m.worst ? c : m), checks[0]);
  return { gate: "V3m-master", verdict: checks.length === frames.length && checks.every((c) => c.pass) ? "PASS" : "FAIL", limit: V3M.maxTileMaster, frames: checks, worst };
}

export function contactSheet(files, out, { cellW = 640, labels = [] } = {}) {
  const n = files.length, cols = n <= 4 ? n : n <= 9 ? 3 : 5, rows = Math.ceil(n / cols);
  const cellH = Math.round(cellW * 9 / 16 / 2) * 2;
  const font = "C\\:/Windows/Fonts/arial.ttf";
  const tryRun = (withLabels) => {
    const parts = files.map((_, i) => `[${i}]scale=${cellW}:${cellH}:force_original_aspect_ratio=decrease,pad=${cellW}:${cellH}:(ow-iw)/2:(oh-ih)/2:color=black` +
      (withLabels && labels[i] ? `,drawtext=fontfile='${font}':text='${labels[i]}':x=10:y=10:fontsize=22:fontcolor=white:box=1:boxcolor=black@0.6` : "") + `[c${i}]`);
    const layout = files.map((_, i) => `${(i % cols) * cellW}_${Math.floor(i / cols) * cellH}`).join("|");
    const fill = Array.from({ length: cols * rows - n }, (_, k) => `color=black:s=${cellW}x${cellH}:d=1[e${k}]`);
    const ins = [...files.map((_, i) => `[c${i}]`), ...fill.map((_, k) => `[e${k}]`)].join("");
    const lay = cols * rows > n ? layout + "|" + Array.from({ length: cols * rows - n }, (_, k) => { const i = n + k; return `${(i % cols) * cellW}_${Math.floor(i / cols) * cellH}`; }).join("|") : layout;
    const graph = [...parts, ...fill, `${ins}xstack=inputs=${cols * rows}:layout=${lay}[out]`].join(";");
    return spawnSync("ffmpeg", ["-v", "error", "-y", ...files.flatMap((f) => ["-i", f]), "-filter_complex", graph, "-map", "[out]", "-frames:v", "1", "-update", "1", out], { encoding: "utf8" });
  };
  let r = tryRun(true);
  if (r.status !== 0) r = tryRun(false);
  if (r.status !== 0) throw new Error("contact sheet failed: " + r.stderr.slice(0, 800));
  return out;
}

// ---------------------------------------------------------------- render + gates
function ctxLog(type, title, body) {
  const tmp = path.join(os.tmpdir(), `ctxlog-mograph-${process.pid}.md`);
  fs.writeFileSync(tmp, body);
  const r = spawnSync(process.execPath, [path.join(repo, "scripts", "ctx.mjs"), "log", "--type", type, "--title", title, "--body-file", tmp], { encoding: "utf8", cwd: repo });
  fs.rmSync(tmp, { force: true });
  if (r.status !== 0) throw new Error("ctx log failed: " + r.stderr);
  return r.stdout.trim();
}

function printIssues(res, log) {
  log(`V2m ${res.verdict}: ${res.blocks} BLOCK, ${res.warns} WARN`);
  for (const i of res.issues) log(`  ${i.level} ${i.where}: ${i.why}`);
}

/** Clean review copy, fitted inside 1920x1080 like scripts/watermark.mjs, but BT.709 converted and tagged
 *  (BFS YES_NO N15/Y23: untagged encodes shift Dark Navy). */
export function reviewBt709(master, out, W, H) {
  const k = Math.min(1920 / W, 1080 / H, 1);
  const rw = Math.round((W * k) / 2) * 2, rh = Math.round((H * k) / 2) * 2;
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", master,
    "-vf", `scale=${rw}:${rh}:flags=lanczos:in_color_matrix=bt709:out_color_matrix=bt709,format=yuv420p`,
    "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-movflags", "+faststart", "-an", out], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("review copy failed: " + r.stderr.slice(0, 800));
  return { review: out, width: rw, height: rh };
}

export async function runRender(stem, { size, clients, gl, concurrency = null, doDeliver = false, outDir = defaultDirs().renders, log = console.error } = {}) {
  const res = { stem, kind: "mograph", startedAt: new Date().toISOString(), gates: {} };
  const pre = await v2m(stem, { size, clients });
  res.gates.V2m = { verdict: pre.verdict, blocks: pre.blocks, warns: pre.warns, issues: pre.issues };
  res.spec = pre.spec;
  printIssues(pre, log);
  const done = () => { fs.mkdirSync(outDir, { recursive: true }); fs.writeFileSync(path.join(outDir, `${stem}.pipeline.json`), JSON.stringify(res, null, 2)); return res; };
  if (pre.verdict !== "READY") { res.stoppedAt = "V2m"; return done(); }

  log(`spec (${pre.spec.source}): ${pre.spec.width}x${pre.spec.height} @ ${pre.spec.fps} fps, ${pre.meta.seconds} s`);
  const ctx = await prepare(pre, { gl });
  log("V3m: determinism (checkpoints rendered alone, twice, opposite orders)");
  const rep = await v3mRepeat(pre, ctx, { log });
  res.gates.V3m = { repeat: { verdict: rep.verdict, worst: rep.worst, limit: rep.limit, frames: rep.frames } };
  const contact = contactSheet(Object.values(rep.stills), path.join(pre.work, "contact.png"),
    { labels: rep.frames.map((c) => `f${c.frame}  ${c.seconds}s`) });
  res.contact = contact;
  if (rep.verdict !== "PASS") { res.stoppedAt = "V3m"; return done(); }

  log("stage 4: master render");
  const { width: W, height: H, fps, durationInFrames } = ctx.composition;
  fs.mkdirSync(outDir, { recursive: true });
  const master = path.join(outDir, `${stem}_${W}x${H}_${fps}p_P4444.mov`);
  const review = path.join(outDir, `${stem}_1080p_h264.mp4`);
  let last = -1;
  await renderMedia({
    ...ctx, codec: "prores", proResProfile: "4444", pixelFormat: "yuva444p10le", colorSpace: "bt709", imageFormat: "png", outputLocation: master,
    overwrite: true, concurrency, timeoutInMilliseconds: 180000,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; log(`render ${p * 10}%`); } },
  });
  log(`review copy (${watermarkOn() ? "watermarked" : "clean"})`);
  if (watermarkOn()) makeReview(master, { out: review, width: W, height: H });
  else reviewBt709(master, review, W, H);
  res.render = { master, review, width: W, height: H, fps, frames: durationInFrames };

  log("V3m: master matches the stills");
  const mm = await v3mMaster(master, rep);
  res.gates.V3m.master = { verdict: mm.verdict, worst: mm.worst, limit: mm.limit, frames: mm.frames };
  res.gates.V3m.verdict = mm.verdict === "PASS" ? "PASS" : "FAIL";
  if (mm.verdict !== "PASS") { res.stoppedAt = "V3m"; return done(); }

  log("V4: master check");
  res.gates.V4 = v4check(master, { width: W, height: H, fps, frames: Math.round(pre.meta.seconds * fps) });
  if (res.gates.V4.verdict !== "PASS") { res.stoppedAt = "V4"; return done(); }
  if (doDeliver) {
    log("V5: deliver to Drive");
    res.gates.V5 = deliver(master, { log });
    if (res.gates.V5.verdict !== "PASS") { res.stoppedAt = "V5"; return done(); }
  }
  return done();
}

export function summary(res) {
  const L = [];
  const g = res.gates;
  if (g.V2m) L.push(`V2m ${g.V2m.verdict} (mograph check: lint, meta, spec, assets): ${g.V2m.blocks} BLOCK, ${g.V2m.warns} WARN${g.V2m.issues.length ? ": " + g.V2m.issues.map((i) => `${i.level} ${i.where}: ${i.why}`).join("; ") : ""}.`);
  if (res.spec) L.push(`Spec (${res.spec.source}): ${res.spec.width}x${res.spec.height} @ ${res.spec.fps} fps.`);
  if (g.V3m?.repeat) L.push(`V3m determinism ${g.V3m.repeat.verdict}: ${g.V3m.repeat.frames.length} checkpoints rendered alone twice (opposite order, fresh browser), worst 32 px tile ${g.V3m.repeat.worst.worst}/255 @f${g.V3m.repeat.worst.frame} (limit ${g.V3m.repeat.limit}).`);
  if (g.V3m?.master) L.push(`V3m master match ${g.V3m.master.verdict}: checkpoints decoded from the master vs the stills, worst tile ${g.V3m.master.worst.worst}/255 @f${g.V3m.master.worst.frame} (limit ${g.V3m.master.limit}).`);
  if (res.contact) L.push(`Contact sheet: ${res.contact}`);
  if (res.render) L.push(`Master: ${path.basename(res.render.master)}; review copy ${path.basename(res.render.review)}.`);
  if (g.V4) L.push(`V4 ${g.V4.verdict}: ${g.V4.summary}${g.V4.failures.length ? " | failures: " + g.V4.failures.join("; ") : ""}.`);
  if (g.V5) L.push(`V5 ${g.V5.verdict}: ${g.V5.link || "(no link)"}; rclone check ${g.V5.check ? g.V5.check.differences + " differences" : "-"}.`);
  if (res.stoppedAt) L.push(`STOPPED at ${res.stoppedAt}.`);
  return L.join("\n\n");
}

// ---------------------------------------------------------------- CLI
async function main() {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const opt = { size: get("--size"), clients: get("--clients"), gl: get("--gl"), at: get("--at"), frame: get("--frame"), width: get("--width"), out: get("--out"), concurrency: get("--concurrency"), outDir: get("--out-dir") };
  const flags = new Set(args.filter((a) => a.startsWith("--")));
  const [cmd, stem] = args.filter((a) => !a.startsWith("--"));
  const log = console.error;
  const usage = () => { console.error(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\n").slice(1, 16).join("\n").replace(/^\/\/ ?/gm, "")); process.exit(2); };
  if (cmd === "list") { for (const s of listShots()) console.log(s); return; }
  if (!cmd || !stem) usage();

  if (cmd === "check") {
    const r = await v2m(stem, opt);
    printIssues(r, console.log);
    if (r.stage) for (const [k, a] of Object.entries(r.stage.assets)) console.log(`  asset ${k}: ${a.src}${a.srcPx ? ` ${a.srcPx.join("x")} -> ${a.stagedPx.join("x")}` : ""}`);
    console.log(`spec: ${r.spec ? `${r.spec.width}x${r.spec.height} @ ${r.spec.fps} fps (${r.spec.source})` : "-"}`);
    process.exit(r.verdict === "READY" ? 0 : 1);
  }
  const pre = await v2m(stem, opt);
  if (pre.verdict !== "READY") { printIssues(pre, log); process.exit(1); }
  const scaleTo = (w) => { const W = +w; return { width: W, height: Math.round((W * pre.spec.height) / pre.spec.width / 2) * 2 }; };

  if (cmd === "still") {
    const ctx = await prepare(pre, { ...(opt.width ? scaleTo(opt.width) : {}), gl: opt.gl });
    const f = opt.frame != null ? +opt.frame : frameOf(pre.meta, +(opt.at ?? 0));
    const out = opt.out || path.join(pre.work, "stills", `${stem}_f${String(f).padStart(4, "0")}${opt.width ? `_${opt.width}w` : ""}.png`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await renderStill({ ...ctx, frame: f, output: out, imageFormat: "png", overwrite: true, timeoutInMilliseconds: 180000 });
    console.log(out);
  } else if (cmd === "contact") {
    const ctx = await prepare(pre, { ...scaleTo(opt.width || 1280), gl: opt.gl });
    const frames = [...new Set(pre.meta.checkpoints.map((s) => frameOf(pre.meta, s)))].sort((a, b) => a - b);
    const browser = await openBrowser("chrome", { chromiumOptions: ctx.chromiumOptions });
    let files;
    try { files = await stills(ctx, frames, path.join(pre.work, "contact"), { browser }); } finally { await browser.close({ silent: true }); }
    const out = opt.out || path.join(pre.work, "contact_preview.png");
    console.log(contactSheet(frames.map((f) => files[f]), out, { labels: frames.map((f) => `f${f}  ${(f / pre.meta.fps).toFixed(2)}s`) }));
  } else if (cmd === "preview") {
    const ctx = await prepare(pre, { ...scaleTo(opt.width || 1920), gl: opt.gl });
    const out = opt.out || path.join(opt.outDir || defaultDirs().renders, `${stem}_preview_${ctx.composition.width}w.mp4`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    let last = -1;
    await renderMedia({ ...ctx, codec: "h264", crf: 16, pixelFormat: "yuv420p", colorSpace: "bt709", imageFormat: "jpeg", jpegQuality: 95, outputLocation: out, overwrite: true,
      concurrency: opt.concurrency ? +opt.concurrency : null, timeoutInMilliseconds: 180000,
      onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; log(`preview ${p * 10}%`); } } });
    console.log(out);
  } else if (cmd === "render") {
    const res = await runRender(stem, { size: opt.size, clients: opt.clients, gl: opt.gl, concurrency: opt.concurrency ? +opt.concurrency : null, doDeliver: flags.has("--deliver"), ...(opt.outDir ? { outDir: opt.outDir } : {}) });
    const text = summary(res);
    console.log(text);
    if (flags.has("--log")) {
      const ids = parseStem(stem);
      const v = res.stoppedAt ? `stopped at ${res.stoppedAt}` : res.gates.V5 ? "V2m, V3m, V4, V5 PASS" : "V2m, V3m, V4 PASS";
      console.log(ctxLog(res.stoppedAt ? "issue" : "update", `Mograph ${ids.shot} v${ids.version}: ${v}`, text + "\n"));
    }
    process.exit(res.stoppedAt ? 1 : 0);
  } else usage();
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}
