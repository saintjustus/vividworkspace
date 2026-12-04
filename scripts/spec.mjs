// Deliverable spec per job: master width x height and fps.
//
// Lookup order (first match wins):
//   1. --size WxH / --fps on the command line
//   2. jobs/specs.json, keyed by JOB (the part of the stem before _S##)
//   3. the PROJECT.md default: --scale (2) times the Figma frame, at 30 fps (3840x2160 from a 1920x1080 frame)
//
// The master is the Figma frame scaled uniformly, so the frame must have the deliverable's aspect ratio.
// Figma's export_video (the V3 reference) caps at 4096 px a side, so a frame for a larger deliverable is built
// at a fraction of it (e.g. 2500x2300 for 5000x4600) and the renderer scales up: vectors are drawn at full
// resolution, images at their native pixel size.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SPECS_FILE = path.join(repo, "jobs", "specs.json");
export const FIGMA_VIDEO_MAX = 4096;

export function parseSize(s) {
  const m = /^(\d+)\s*[xX×]\s*(\d+)$/.exec(String(s).trim());
  if (!m) throw new Error(`size '${s}' isn't WxH, e.g. 5000x4600`);
  return { width: +m[1], height: +m[2] };
}

export function loadSpecs(file = SPECS_FILE) {
  if (!fs.existsSync(file)) return {};
  const all = JSON.parse(fs.readFileSync(file, "utf8"));
  delete all._readme;
  return all;
}

/** Spec for a job: { width?, height?, fps, seconds?, source }. width/height undefined = use --scale. */
export function resolveSpec(job, { size, fps, specs = loadSpecs() } = {}) {
  const fromFile = specs[job] || null;
  const out = { fps: 30, source: "default" };
  if (fromFile) Object.assign(out, { width: fromFile.width, height: fromFile.height, fps: fromFile.fps ?? 30, seconds: fromFile.seconds, source: "jobs/specs.json" });
  if (size) Object.assign(out, parseSize(size), { source: "--size" });
  if (fps) { out.fps = +fps; if (out.source === "default") out.source = "--fps"; }
  return out;
}

/**
 * Scale that maps a composition (frame) onto the target master size.
 * Throws when the aspect ratios differ or the result isn't a whole number of pixels.
 */
export function planScale(frame, target) {
  const { width: fw, height: fh } = frame;
  if (!target || !target.width) return null;
  const s = target.width / fw;
  const h = fh * s;
  if (Math.abs(h - target.height) > 1e-6) {
    throw new Error(`frame ${fw}x${fh} doesn't scale to ${target.width}x${target.height} ` +
      `(x${+s.toFixed(6)} gives ${fw * s}x${+h.toFixed(3)}). Give the Figma frame the master's exact aspect ratio, ` +
      `e.g. ${target.width / 2}x${target.height / 2} (half) or ${target.width}x${target.height} (full)`);
  }
  return s;
}

/** Warnings about a frame size, e.g. over Figma's export_video limit. */
export function frameWarnings(frame) {
  const w = [];
  if (frame.width > FIGMA_VIDEO_MAX || frame.height > FIGMA_VIDEO_MAX) {
    w.push(`frame ${frame.width}x${frame.height} is over Figma export_video's ${FIGMA_VIDEO_MAX} px limit, so the V3 reference gets clamped: build the frame at half the master size and let the renderer scale it`);
  }
  return w;
}
