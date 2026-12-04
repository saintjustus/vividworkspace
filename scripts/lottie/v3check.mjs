#!/usr/bin/env node
// Automated V3 export match: compares our Lottie render against Figma's own render of the same frame.
//
//   node scripts/lottie/v3check.mjs <lottie.json> <figma.mp4> [--frames <png dir>] [--out <dir>] [--min 0.97]
//
// <figma.mp4> comes from the Figma MCP `export_video` tool (nodeId = the shot frame, fps = the Lottie fps,
// quality high, natural 1x size). The Lottie is rendered to PNGs with Remotion (scripts/render.mjs frames)
// unless --frames points at an existing render. Every frame is scored with ffmpeg's SSIM (luma+chroma, "All").
// Checkpoints = start, midpoint, end and every keyframe time in the Lottie (the "key poses").
// PASS when every checkpoint and every frame scores at least --min (default 0.97). Writes report.json and
// contact.png (Figma | Lottie | difference x4, one row per checkpoint) to --out.
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

function ff(args, cwd) {
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...args], { encoding: "utf8", maxBuffer: 64 << 20, cwd });
  if (r.status !== 0) throw new Error("ffmpeg failed: " + (r.stderr || "").slice(0, 2000));
  return r;
}
export const MAX_TILE = 6;
const TILE = 32;

// Streams Figma | Lottie plus each one's 3x3 max and min (dilation/erosion) as one side-by-side rawvideo, and
// scores every frame by its worst tile. A pixel only counts as different when it falls outside the other
// render's 3x3 neighbourhood range, so edges that sit up to 1 px apart (sub-pixel text spacing, anti-aliasing)
// don't count, while a wrong colour, a missing layer or a shift of 2 px or more does.
// Figma's export_video is H.264 4:2:0: colour is stored at half resolution, so saturated colour edges (navy text
// on Safety Green, a red badge on chrome) are smeared over 2 px. Our Lottie frames are full-colour PNGs, so they
// go through the same chroma subsampling before scoring; luma (where shape, position and size errors show) is
// untouched. Returns the pix_fmt to round-trip through, or null for a 4:4:4 / RGB reference.
export function referenceChroma(mp4) {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=pix_fmt", "-of", "default=nw=1:nk=1", mp4], { encoding: "utf8" });
  const fmt = (r.stdout || "").trim();
  return /^yuvj?4[12][02]p/.test(fmt) && !/^yuvj?444/.test(fmt) ? fmt.replace(/^yuvj/, "yuv") : null;
}
const asReference = (sub) => (sub ? `format=${sub},` : "");

function tileScores(figmaMp4, pattern, fps, W, H, n, sub = null) {
  return new Promise((resolve, reject) => {
    const ts = `setpts=N/(${fps}*TB)`;
    const graph =
      `[0:v]scale=${W}:${H},format=gbrp,${ts},split=3[f][f1][f2];[f1]dilation[fx];[f2]erosion[fn];` +
      `[1:v]format=rgba,premultiply=inplace=1,${asReference(sub)}format=gbrp,${ts},split=3[l][l1][l2];[l1]dilation[lx];[l2]erosion[ln];` +
      `[f][l][fx][fn][lx][ln]hstack=inputs=6,format=rgb24`;
    const p = spawn("ffmpeg", ["-v", "error", "-i", figmaMp4, "-framerate", fps, "-i", pattern, "-lavfi", graph,
      "-frames:v", String(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
    const rowBytes = W * 6 * 3, frameBytes = rowBytes * H, seg = W * 3;
    const tx = Math.ceil(W / TILE), ty = Math.ceil(H / TILE);
    const out = [];
    let chunks = [], have = 0, err = "";
    const score = (fr) => {
      const sums = new Float64Array(tx * ty), counts = new Uint32Array(tx * ty);
      for (let y = 0; y < H; y++) {
        const r0 = y * rowBytes, trow = ((y / TILE) | 0) * tx;
        for (let x = 0; x < W; x++) {
          const F = r0 + x * 3, L = F + seg, FX = L + seg, FN = FX + seg, LX = FN + seg, LN = LX + seg;
          let d = 0;
          for (let c = 0; c < 3; c++) {
            const f = fr[F + c], l = fr[L + c];
            const d1 = Math.max(l - fr[FX + c], fr[FN + c] - l, 0), d2 = Math.max(f - fr[LX + c], fr[LN + c] - f, 0);
            if (d1 > d) d = d1;
            if (d2 > d) d = d2;
          }
          const t = trow + ((x / TILE) | 0);
          sums[t] += d; counts[t]++;
        }
      }
      let best = 0, at = 0;
      for (let t = 0; t < sums.length; t++) { const m = sums[t] / counts[t]; if (m > best) { best = m; at = t; } }
      return { score: +best.toFixed(2), at: [(at % tx) * TILE, ((at / tx) | 0) * TILE] };
    };
    p.stdout.on("data", (chunk) => {
      chunks.push(chunk); have += chunk.length;
      if (have < frameBytes) return;
      let buf = Buffer.concat(chunks);
      while (buf.length >= frameBytes) { out.push(score(buf.subarray(0, frameBytes))); buf = buf.subarray(frameBytes); }
      chunks = [buf]; have = buf.length;
    });
    p.stderr.on("data", (d) => (err += d));
    p.on("close", (code) => (code === 0 && out.length ? resolve(out) : reject(new Error("tile diff ffmpeg failed: " + err.slice(0, 2000)))));
  });
}

function keyTimes(lottie) {
  const ts = new Set();
  const walk = (o) => {
    if (Array.isArray(o)) return o.forEach(walk);
    if (!o || typeof o !== "object") return;
    if (o.a === 1 && Array.isArray(o.k)) o.k.forEach((kf) => typeof kf.t === "number" && ts.add(kf.t));
    Object.values(o).forEach(walk);
  };
  walk(lottie.layers); walk(lottie.assets);
  return [...ts];
}

export async function v3check(lottieFile, figmaMp4, { framesDir, outDir, min = 0.97, maxTile = MAX_TILE, log = () => {} } = {}) {
  const lottie = JSON.parse(fs.readFileSync(lottieFile, "utf8"));
  const stem = path.basename(lottieFile).replace(/\.json$/i, "");
  outDir = outDir || path.join(path.dirname(figmaMp4), stem + ".v3");
  fs.mkdirSync(outDir, { recursive: true });
  if (!framesDir) {
    const { renderPngFrames } = await import("../render.mjs");
    framesDir = path.join(outDir, "lottie_frames");
    log("rendering Lottie frames");
    await renderPngFrames(lottieFile, { outDir: framesDir, scale: 1 });
  }
  const nLottie = fs.readdirSync(framesDir).filter((f) => /^\d+\.png$/.test(f)).length;
  const pad = fs.readdirSync(framesDir).find((f) => /^\d+\.png$/.test(f)).length - 4;
  const pattern = path.join(framesDir, `%0${pad}d.png`);

  // Figma's MP4 is the reference. Two measures per frame, both against the same frame of the MP4:
  // 1. ssim: ffmpeg SSIM over the whole frame (overall likeness; tolerant of codec noise).
  // 2. tile: the mean per-pixel RGB difference (0-255, max over channels, 1 px shift tolerance, see
  //    tileScores) in every 32x32 tile; the frame scores its worst tile. This catches local errors
  //    (a shifted label, a wrong colour) that a whole-frame SSIM hides.
  const fpsArg = String(lottie.fr);
  const W = lottie.w, H = lottie.h;
  const sub = referenceChroma(figmaMp4);
  if (sub) log(`reference is ${sub}: Lottie frames get the same chroma subsampling before scoring`);
  const prep = (fig) => fig
    ? `[0:v]scale=${W}:${H},format=yuv444p,setpts=N/(${fpsArg}*TB)`
    : `[1:v]format=rgba,premultiply=inplace=1,${asReference(sub)}format=yuv444p,setpts=N/(${fpsArg}*TB)`;
  ff(["-i", figmaMp4, "-framerate", fpsArg, "-i", pattern, "-lavfi",
    `${prep(true)}[a];${prep(false)}[b];[a][b]ssim=stats_file=ssim.log`,
    "-frames:v", String(nLottie), "-f", "null", "-"], outDir); // run in outDir: filter paths can't hold quotes
  const ssimByFrame = new Map(fs.readFileSync(path.join(outDir, "ssim.log"), "utf8").trim().split(/\r?\n/).map((line) => {
    const m = /n:(\d+).*All:([\d.]+)/.exec(line);
    return [+m[1] - 1, +m[2]];
  }));
  const tiles = await tileScores(figmaMp4, pattern, fpsArg, W, H, nLottie, sub);
  const perFrame = tiles.map((t, frame) => ({ frame, ssim: ssimByFrame.get(frame) ?? null, tile: t.score, tileAt: t.at }));
  const ok = (p) => p.ssim !== null && p.ssim >= min && p.tile <= maxTile;

  const last = nLottie - 1;
  const cps = new Map([[0, "start"], [Math.round(last / 2), "midpoint"], [last, "end"]]);
  for (const t of keyTimes(lottie)) { const f = Math.min(last, Math.max(0, Math.round(t))); if (!cps.has(f)) cps.set(f, "key pose"); }
  const checkpoints = [...cps.entries()].sort((a, b) => a[0] - b[0]).map(([frame, kind]) => {
    const p = perFrame[frame];
    return { frame, time: +(frame / lottie.fr).toFixed(3), kind, ssim: p.ssim, tile: p.tile, pass: ok(p) };
  });
  const worstSsim = perFrame.reduce((w, p) => (p.ssim < w.ssim ? p : w), perFrame[0]);
  const worstTile = perFrame.reduce((w, p) => (p.tile > w.tile ? p : w), perFrame[0]);
  const mean = perFrame.reduce((t, p) => t + p.ssim, 0) / perFrame.length;
  const failing = perFrame.filter((p) => !ok(p)).map((p) => p.frame);

  // Contact sheet: Figma | Lottie | |difference| x4, one row per checkpoint plus the worst frames,
  // top to bottom in frame order (report.contactRows lists the frame of each row).
  const rows = [...new Set([...checkpoints.map((c) => c.frame), worstSsim.frame, worstTile.frame])].sort((a, b) => a - b);
  const rowDir = path.join(outDir, "rows");
  fs.rmSync(rowDir, { recursive: true, force: true });
  fs.mkdirSync(rowDir, { recursive: true });
  rows.forEach((frame, i) => {
    const lp = path.join(framesDir, String(frame).padStart(pad, "0") + ".png");
    ff(["-i", figmaMp4, "-i", lp, "-filter_complex",
      `[0:v]select=eq(n\\,${frame}),scale=${W}:${H},format=rgb24,split[f1][f2];` +
      `[1:v]format=rgba,premultiply=inplace=1,format=rgb24,split[l1][l2];` +
      `[f2][l2]blend=all_mode=difference,lutrgb=r=min(val*4\\,255):g=min(val*4\\,255):b=min(val*4\\,255)[d];` +
      `[f1][l1][d]hstack=inputs=3,scale=1440:-2`,
      "-frames:v", "1", path.join(rowDir, String(i).padStart(3, "0") + ".png")]);
  });
  const contact = path.join(outDir, "contact.png");
  ff(["-framerate", "1", "-i", path.join(rowDir, "%03d.png"), "-vf", `tile=1x${rows.length}`, "-frames:v", "1", contact]);

  const pass = failing.length === 0;
  const report = {
    check: "V3 export match (automated)", lottie: lottieFile, reference: figmaMp4,
    thresholds: { minSsim: min, maxTileDiff: maxTile }, referenceChroma: sub || "full", verdict: pass ? "PASS" : "FAIL",
    frames: perFrame.length, failingFrames: failing, meanSsim: +mean.toFixed(5),
    worstSsim: { frame: worstSsim.frame, ssim: worstSsim.ssim },
    worstTile: { frame: worstTile.frame, diff: worstTile.tile, at: worstTile.tileAt },
    checkpoints, contact, contactRows: rows,
  };
  fs.writeFileSync(path.join(outDir, "report.json"), JSON.stringify({ ...report, perFrame }, null, 2));
  return report;
}

async function main() {
  const args = process.argv.slice(2);
  const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const framesDir = get("--frames"), outDir = get("--out"), min = get("--min");
  const [lottieFile, figmaMp4] = args;
  if (!lottieFile || !figmaMp4) { console.error("usage: node scripts/lottie/v3check.mjs <lottie.json> <figma.mp4> [--frames dir] [--out dir] [--min 0.97]"); process.exit(2); }
  const report = await v3check(lottieFile, figmaMp4, { framesDir, outDir, min: min ? +min : undefined, log: (m) => console.error(m) });
  console.log(JSON.stringify(report, null, 2));
  process.exit(report.verdict === "PASS" ? 0 : 1);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}
