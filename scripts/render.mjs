#!/usr/bin/env node
// Local master renderer (pipeline stage 4, runs on the render machine).
//
//   node scripts/render.mjs master <JOB_S##_Name_v###.json> [--out-dir <renders>] [--scale 2 | --size WxH]
//       -> <JOB_S##_Name_v###>_<W>x<H>_<fps>p_P4444.mov  (ProRes 4444, yuva444p10le, PNG frames)
//       -> <JOB_S##_Name_v###>_1080p_h264.mp4            (review copy, fitted inside 1920x1080, aspect kept)
//   --size renders at that exact master size; the Lottie must have the same aspect ratio (scripts/spec.mjs).
//   node scripts/render.mjs frames <lottie.json> --out-dir <dir> [--scale 1]
//       -> <dir>/0000.png ... one PNG per frame (used by the V3 check)
//
// Remotion plays the Lottie with lottie-web's SVG renderer, so a 2x master is drawn at full vector
// resolution, not upscaled.
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { bundle } from "@remotion/bundler";
import { renderMedia, renderFrames, selectComposition } from "@remotion/renderer";
import { planScale, parseSize } from "./spec.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const defaultDirs = () => {
  const base = path.join(os.homedir(), "MotionPipeline");
  return { exports: path.join(base, "exports"), renders: path.join(base, "renders"), v3: path.join(base, "v3") };
};

let served = null;
async function serveUrl() {
  if (!served) served = await bundle({ entryPoint: path.join(repo, "render", "index.jsx"), onProgress: () => {} });
  return served;
}
async function comp(lottie) {
  const inputProps = { animationData: lottie };
  const composition = await selectComposition({ serveUrl: await serveUrl(), id: "Shot", inputProps });
  return { composition, inputProps };
}
const stem = (file) => path.basename(file).replace(/\.json$/i, "");

export async function renderMaster(lottieFile, { outDir = defaultDirs().renders, scale = 2, width, height, log = console.log } = {}) {
  const lottie = JSON.parse(fs.readFileSync(lottieFile, "utf8"));
  const { composition, inputProps } = await comp(lottie);
  if (width) scale = planScale(composition, { width, height });
  const W = Math.round(composition.width * scale), H = Math.round(composition.height * scale);
  fs.mkdirSync(outDir, { recursive: true });
  const master = path.join(outDir, `${stem(lottieFile)}_${W}x${H}_${composition.fps}p_P4444.mov`);
  const review = path.join(outDir, `${stem(lottieFile)}_1080p_h264.mp4`);
  let last = -1;
  await renderMedia({
    serveUrl: await serveUrl(), composition, inputProps, codec: "prores", proResProfile: "4444",
    pixelFormat: "yuva444p10le", imageFormat: "png", scale, outputLocation: master, overwrite: true,
    onProgress: ({ progress }) => { const p = Math.floor(progress * 10); if (p !== last) { last = p; log(`render ${p * 10}%`); } },
  });
  const ff = spawnSync("ffmpeg", ["-v", "error", "-y", "-i", master, "-vf", "scale=1920:1080:force_original_aspect_ratio=decrease:force_divisible_by=2:flags=lanczos,format=yuv420p",
    "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", review], { encoding: "utf8" });
  if (ff.status !== 0) throw new Error("review copy failed: " + ff.stderr);
  return { master, review, width: W, height: H, scale, fps: composition.fps, frames: composition.durationInFrames };
}

export async function renderPngFrames(lottieFile, { outDir, scale = 1 } = {}) {
  const lottie = JSON.parse(fs.readFileSync(lottieFile, "utf8"));
  const { composition, inputProps } = await comp(lottie);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  await renderFrames({
    serveUrl: await serveUrl(), composition, inputProps, imageFormat: "png", scale, outputDir: outDir,
    imageSequencePattern: "[frame].[ext]", onStart: () => {}, onFrameUpdate: () => {},
  });
  const files = fs.readdirSync(outDir).filter((f) => f.endsWith(".png")).sort();
  return { dir: outDir, frames: files.length, fps: composition.fps, width: composition.width * scale, height: composition.height * scale };
}

async function main() {
  const args = process.argv.slice(2);
  const get = (flag) => { const i = args.indexOf(flag); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const outDir = get("--out-dir"), scale = get("--scale"), size = get("--size");
  const [mode, file] = args;
  if (!file || !["master", "frames"].includes(mode)) {
    console.error("usage: node scripts/render.mjs master|frames <lottie.json> [--out-dir dir] [--scale n | --size WxH]"); process.exit(2);
  }
  const res = mode === "master"
    ? await renderMaster(file, { outDir: outDir || undefined, scale: scale ? +scale : 2, ...(size ? parseSize(size) : {}) })
    : await renderPngFrames(file, { outDir: outDir || path.join(defaultDirs().v3, stem(file) + ".lottie_frames"), scale: scale ? +scale : 1 });
  console.log(JSON.stringify(res, null, 2));
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}
