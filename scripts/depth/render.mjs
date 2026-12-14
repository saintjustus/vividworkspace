#!/usr/bin/env node
// Depth renderer: renders a Figma shot split into per-layer Lotties (scripts/depth/split.mjs) with Z depth,
// a drifting camera and a particle field (render/depth.jsx + render/depth/<shot>.js). The Figma frame is unchanged.
//
//   node scripts/depth/render.mjs still   <JOB_S##_Name_v###> --at <s>[,<s>...] [--k 1]   PNG stills (prints paths)
//   node scripts/depth/render.mjs preview <stem> [--k 0.5]                               quick H.264 preview
//   node scripts/depth/render.mjs master  <stem> [--size WxH] [--concurrency n]          ProRes 4444 + review + V4
//   node scripts/depth/render.mjs layercheck <stem>     the split layers with depth, camera and particles OFF, at 1x,
//        compared frame by frame with Figma's export_video (<v3>/<stem>.figma.mp4, or --ref): SSIM >= 0.97 (V3's bar)
//
// Colour: masters, previews and review copies are BT.709 converted and tagged, as the mograph renderer does
// (BFS YES_NO N15/Y23: untagged encodes are read as BT.601 by some players and shift Dark Navy).
//
// The shot module is render/depth/<JOB>_S##_<Name>.js (no version); the stem's version is the render's.
// Inputs: <exports>/<stem>.layers/ (from split.mjs). Outputs: stills/previews in <v3>/<stem>.depth/, masters and
// review copies in <renders>/ (same names as scripts/render.mjs).
import fs from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { defaultDirs } from "../render.mjs";
import { resolveSpec } from "../spec.mjs";
import { makeReview, watermarkOn } from "../watermark.mjs";
import { v4check } from "../v4check.mjs";
import { reviewBt709 } from "../mograph.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const STEM = /^([A-Z0-9]+)_S(\d{2,})_([A-Za-z0-9_]+)_v(\d{3})$/;

async function setup(stem, k, flat = false) {
  const m = STEM.exec(stem);
  if (!m) throw new Error(`'${stem}' isn't JOB_S##_ShortName_v###`);
  const shot = `${m[1]}_S${m[2]}_${m[3]}`;
  const dirs = defaultDirs();
  const layers = path.join(dirs.exports, `${stem}.layers`);
  const manifest = JSON.parse(fs.readFileSync(path.join(layers, "manifest.json"), "utf8"));
  const serveUrl = await bundle({ entryPoint: path.join(repo, "render", "depth.jsx"), publicDir: layers, onProgress: () => {} });
  const inputProps = { shot, manifest, k, flat };
  const composition = await selectComposition({ serveUrl, id: "Depth", inputProps });
  return { job: m[1], shot, dirs, manifest, serveUrl, inputProps, composition };
}

const progress = (label) => { let last = -1; return ({ progress: p }) => { const q = Math.floor(p * 10); if (q !== last) { last = q; console.log(`${label} ${q * 10}%`); } }; };

async function main() {
  const args = process.argv.slice(2);
  const get = (f, d) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : d; };
  const at = get("--at"), kArg = get("--k"), size = get("--size"), conc = get("--concurrency"), ref = get("--ref");
  const [mode, stem] = args;
  if (!stem || !["still", "preview", "master", "layercheck"].includes(mode)) {
    console.error("usage: node scripts/depth/render.mjs still|preview|master|layercheck <JOB_S##_Name_v###> [--at s,s] [--k n] [--size WxH] [--concurrency n] [--ref figma.mp4]");
    process.exit(2);
  }
  const concurrency = conc ? +conc : undefined;
  if (mode === "still") {
    const ctx = await setup(stem, kArg ? +kArg : 1);
    const out = path.join(ctx.dirs.v3, `${stem}.depth`);
    fs.mkdirSync(out, { recursive: true });
    const browser = await openBrowser("chrome");
    for (const s of (at || "0").split(",").map(Number)) {
      const frame = Math.min(ctx.composition.durationInFrames - 1, Math.round(s * ctx.composition.fps));
      const output = path.join(out, `still_${String(frame).padStart(4, "0")}.png`);
      await renderStill({ serveUrl: ctx.serveUrl, composition: ctx.composition, inputProps: ctx.inputProps, frame, output, imageFormat: "png", overwrite: true, puppeteerInstance: browser });
      console.log(output);
    }
    await browser.close({ silent: true });
    return;
  }
  if (mode === "preview") {
    const ctx = await setup(stem, kArg ? +kArg : 0.5);
    const out = path.join(ctx.dirs.v3, `${stem}.depth`, `${stem}_preview.mp4`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    await renderMedia({ serveUrl: ctx.serveUrl, composition: ctx.composition, inputProps: ctx.inputProps, codec: "h264", crf: 18, pixelFormat: "yuv420p", colorSpace: "bt709", imageFormat: "jpeg", jpegQuality: 92, outputLocation: out, overwrite: true, concurrency, onProgress: progress("preview") });
    console.log(out);
    return;
  }
  if (mode === "layercheck") {
    const ctx = await setup(stem, 1, true);
    const figma = ref || path.join(ctx.dirs.v3, `${stem}.figma.mp4`);
    if (!fs.existsSync(figma)) throw new Error(`no Figma reference ${figma} (export_video at 1x, or --ref)`);
    const dir = path.join(ctx.dirs.v3, `${stem}.depth`); fs.mkdirSync(dir, { recursive: true });
    const flatOut = path.join(dir, `${stem}_flat.mp4`);
    await renderMedia({ serveUrl: ctx.serveUrl, composition: ctx.composition, inputProps: ctx.inputProps, codec: "h264", crf: 8, pixelFormat: "yuv420p", colorSpace: "bt709", imageFormat: "png", outputLocation: flatOut, overwrite: true, concurrency, onProgress: progress("flat") });
    const stats = path.join(dir, "layercheck_ssim.txt");
    const W = ctx.composition.width, H = ctx.composition.height;
    const r = spawnSync("ffmpeg", ["-v", "error", "-i", flatOut, "-i", figma, "-filter_complex", `[1]scale=${W}:${H}:flags=lanczos[r];[0][r]ssim=stats_file=layercheck_ssim.txt`, "-f", "null", "-"], { cwd: dir, encoding: "utf8" });
    if (r.status !== 0) throw new Error("ssim failed: " + r.stderr.slice(0, 500));
    const rows = fs.readFileSync(stats, "utf8").trim().split(/\r?\n/).map((l) => ({ n: +/n:(\d+)/.exec(l)[1] - 1, all: +/All:([\d.]+)/.exec(l)[1] }));
    const worst = rows.reduce((a, b) => (b.all < a.all ? b : a));
    const mean = rows.reduce((a, b) => a + b.all, 0) / rows.length;
    const fails = rows.filter((x) => x.all < 0.97);
    console.log(JSON.stringify({ gate: "layer check (depth off vs Figma)", frames: rows.length, meanSSIM: +mean.toFixed(4), worst: { frame: worst.n, ssim: worst.all }, below097: fails.length, verdict: fails.length ? "FAIL" : "PASS", flat: flatOut }, null, 1));
    return;
  }
  // master: k from the job spec (jobs/specs.json) or --size; the frame must have the master's aspect ratio.
  const m = STEM.exec(stem);
  const spec = resolveSpec(m[1], { size });
  const probe = await setup(stem, 1);
  const { w, h } = probe.manifest.frame;
  const k = spec.width ? spec.width / w : 2;
  if (spec.width && Math.abs((h * k) / spec.height - 1) > 0.002) throw new Error(`frame ${w}x${h} doesn't fit ${spec.width}x${spec.height}`);
  const ctx = await setup(stem, k);
  const W = ctx.composition.width, H = ctx.composition.height, fps = ctx.composition.fps;
  fs.mkdirSync(ctx.dirs.renders, { recursive: true });
  const master = path.join(ctx.dirs.renders, `${stem}_${W}x${H}_${fps}p_P4444.mov`);
  const review = path.join(ctx.dirs.renders, `${stem}_1080p_h264.mp4`);
  const t0 = Date.now();
  await renderMedia({
    serveUrl: ctx.serveUrl, composition: ctx.composition, inputProps: ctx.inputProps, codec: "prores", proResProfile: "4444",
    pixelFormat: "yuva444p10le", colorSpace: "bt709", imageFormat: "png", outputLocation: master, overwrite: true, concurrency, timeoutInMilliseconds: 180000,
    onProgress: progress("master"),
  });
  console.log(`master done in ${((Date.now() - t0) / 60000).toFixed(1)} min; review copy (${watermarkOn() ? "watermarked" : "clean"})`);
  if (watermarkOn()) makeReview(master, { out: review, width: W, height: H }); else reviewBt709(master, review, W, H);
  const v4 = v4check(master, { width: W, height: H, fps, frames: ctx.composition.durationInFrames });
  const tags = (f) => spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=color_space,color_primaries,color_transfer", "-of", "csv=p=0", f], { encoding: "utf8" }).stdout.trim();
  // Dark Navy check (Y23): the median of a background patch in the review copy, decoded as a player would (BT.709).
  const px = spawnSync("ffmpeg", ["-v", "error", "-ss", "0", "-i", review, "-vf", "crop=8:8:2:ih-10,scale=1:1:flags=area,format=rgb24", "-frames:v", "1", "-f", "rawvideo", "-"], { maxBuffer: 1 << 20 }).stdout;
  console.log(JSON.stringify({ master, review, v4: { verdict: v4.verdict, summary: v4.summary, failures: v4.failures },
    colour: { master: tags(master), review: tags(review), darkNavyDecoded: [...px], darkNavyExpected: [12, 39, 71] } }, null, 1));
  if (v4.verdict !== "PASS") process.exit(1);
}

main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
