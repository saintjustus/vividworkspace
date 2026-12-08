#!/usr/bin/env node
// 1080p review copy (pipeline stage 4), clean or watermarked. The master is always clean.
// Since 2026-12-08 (Ian: "we will no longer be using watermarks") review copies are clean by default:
// jobs/delivery.json "watermark": false. Pass --watermark (or set it true) to get the old look back.
//
//   node scripts/watermark.mjs <master.mov> [--out <review.mp4>] [--still <seconds>] [--logo-dir <dir>] [--watermark|--clean]
//       -> <JOB_S##_Name_v###>_1080p_h264.mp4 next to the master (fitted inside 1920x1080, aspect kept)
//       --still writes one PNG of that moment instead (for checking the look)
//
// Watermarked look (only when turned on):
//   - the white Vivid V mark ("Vivid White.png", the only logo used) tiled in a staggered grid over the
//     whole frame, low opacity.
//   - a corner lockup, bottom right: the white V mark, "VIVID VISUALS", and a line naming the shot and
//     version ("REVIEW COPY · BFSNE27HALL · S14 Intro Sponsors · v001"), so every review file is traceable.
//   - sizes follow the frame area, so it holds up from 16:9 down to thin strips (hallway 1920x488,
//     ring 1920x160).
// The logo files are media and never go in git. They live in ~/MotionPipeline/watermark
// ("Vivid White.png", copied from the Drive folder "Watermark Logos").
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export const LOGO_DIR = path.join(os.homedir(), "MotionPipeline", "watermark");
const DELIVERY_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "jobs", "delivery.json");
/** Whether review copies carry the watermark (jobs/delivery.json "watermark"; default off since 2026-12-08). */
export function watermarkOn() {
  try { return JSON.parse(fs.readFileSync(DELIVERY_FILE, "utf8")).watermark === true; } catch { return false; }
}
const TILE_LOGO = "Vivid White.png", CORNER_LOGO = "Vivid White.png";
const FONT_DIR = process.env.VIVID_FONT_DIR || "C:/Windows/Fonts";
const NAME = /^([A-Z0-9]+)_S(\d{2})_([A-Za-z0-9_]+?)_v(\d{3})/;

const ff = (args) => {
  const r = spawnSync("ffmpeg", args, { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.error) throw new Error("ffmpeg not found: " + r.error.message);
  if (r.status !== 0) throw new Error("ffmpeg failed: " + (r.stderr || "").slice(-1500));
  return r;
};

// Same fit as the old review copy: inside 1920x1080, aspect kept, even sizes.
export function reviewSize(W, H) {
  const r = Math.min(1920 / W, 1080 / H, 1);
  return { rw: 2 * Math.round((W * r) / 2), rh: 2 * Math.round((H * r) / 2) };
}

// The logo PNGs carry wide transparent margins: find the inked box from the alpha channel.
function inkBox(file) {
  const r = ff(["-v", "info", "-loop", "1", "-t", "0.12", "-i", file, "-vf", "alphaextract,format=gray,cropdetect=limit=0.03:round=2:reset=0", "-f", "null", "-"]);
  const m = [...r.stderr.matchAll(/crop=(\d+):(\d+):(\d+):(\d+)/g)].pop();
  if (!m) throw new Error(`no inked area found in ${file}`);
  const [w, h, x, y] = m.slice(1).map(Number);
  return { w, h, x, y };
}

export function shotLabel(stem, short = false) {
  const m = NAME.exec(stem);
  if (!m) return `REVIEW COPY · ${stem}`;
  const [, job, shot, name, ver] = m;
  return short ? `REVIEW COPY · ${job} S${shot} v${ver}` : `REVIEW COPY · ${job} · S${shot} ${name.replace(/_/g, " ")} · v${ver}`;
}

const esc = (s) => s.replace(/\\/g, "\\\\\\\\").replace(/'/g, "\u2019").replace(/:/g, "\\:").replace(/%/g, "\\%");
const fontArg = (file) => `fontfile='${path.join(FONT_DIR, file).replace(/\\/g, "/").replace(/:/g, "\\:")}'`;

// Builds the transparent overlay (one PNG, exactly rw x rh).
export function buildOverlay({ rw, rh, label, shortLabel, out, logoDir = LOGO_DIR, opacity = 0.16 }) {
  const tileSrc = path.join(logoDir, TILE_LOGO), cornerSrc = path.join(logoDir, CORNER_LOGO);
  for (const f of [tileSrc, cornerSrc]) if (!fs.existsSync(f)) throw new Error(`watermark logo missing: ${f} (copy it from the Drive folder "Watermark Logos")`);
  const tb = inkBox(tileSrc), cb = inkBox(cornerSrc);
  const u = Math.sqrt(rw * rh);
  const even = (v) => Math.max(2, 2 * Math.round(v / 2));

  // Corner lockup, bottom right. 16:9-ish frames: stacked (mark, "VIVID VISUALS", shot line). Strips wider
  // than 3:1 (hallway, ring) have no room for a stack: one line on a dark plate, mark at its right end.
  const strip = rw / rh > 3;
  const M = strip ? Math.round(Math.min(24, Math.max(6, rh * 0.04))) : Math.round(0.024 * u), G = Math.max(2, Math.round(0.006 * u));
  const F1 = Math.max(10, Math.round(0.0175 * u)), F2 = Math.max(9, Math.round(0.0105 * u));
  const FS = Math.min(14, Math.max(10, Math.round(rh * 0.025))), PB = Math.max(3, Math.round(FS * 0.45));
  const MW = strip ? even((FS * 1.3 * cb.w) / cb.h) : even(0.07 * u), MH = Math.round((MW * cb.h) / cb.w);
  const line2Y = rh - M - Math.round(F2 * 1.2), line1Y = line2Y - G - Math.round(F1 * 1.2);
  const stripText = `VIVID VISUALS  ·  ${shortLabel || label}`;
  const stripY = rh - M - PB - FS, markY = strip ? Math.round(stripY + FS * 0.55 - MH / 2) : line1Y - G - MH;
  const lockW = strip ? Math.round((stripText.length * FS * 0.56) + MW + 3 * PB + G) : Math.max(MW, Math.round(label.length * F2 * 0.62), Math.round(13 * F1 * 0.75));
  const lockTop = strip ? stripY - PB - G : markY - G;

  // Tile grid, staggered rows, one mark centred on the frame; tiles under the lockup are left out.
  const LW = even(0.105 * u), LH = Math.round((LW * tb.h) / tb.w);
  const cw = Math.round(LW * 2.6), ch = Math.round(LH * 2.7);
  const cx = rw / 2, cy = rh / 2, tiles = [];
  for (let j = -Math.ceil(cy / ch) - 1; j <= Math.ceil(cy / ch) + 1; j++) {
    const off = (Math.abs(j) % 2) * (cw / 2);
    for (let i = -Math.ceil(cx / cw) - 2; i <= Math.ceil(cx / cw) + 2; i++) {
      const x = Math.round(cx + i * cw + off - LW / 2), y = Math.round(cy + j * ch - LH / 2);
      if (x + LW <= 0 || y + LH <= 0 || x >= rw || y >= rh) continue;
      if (x + LW > rw - M - lockW - G && y + LH > lockTop) continue;
      tiles.push([x, y]);
    }
  }

  const g = [];
  g.push(`color=c=black@0.0:s=${rw}x${rh}:d=1,format=rgba[b0]`);
  g.push(`[0]crop=${tb.w}:${tb.h}:${tb.x}:${tb.y},scale=${LW}:${LH}:flags=lanczos,format=rgba,colorchannelmixer=aa=${opacity},split=${tiles.length}${tiles.map((_, k) => `[t${k}]`).join("")}`);
  tiles.forEach(([x, y], k) => g.push(`[b${k}][t${k}]overlay=${x}:${y}:format=auto[b${k + 1}]`));
  const n = tiles.length;
  g.push(`[1]crop=${cb.w}:${cb.h}:${cb.x}:${cb.y},scale=${MW}:${MH}:flags=lanczos,format=rgba,colorchannelmixer=aa=${strip ? 0.95 : 0.85}[mk]`);
  if (strip) {
    // The text's own box is the plate; its right border is widened to sit under the mark too.
    g.push(`[b${n}]drawtext=${fontArg("segoeuib.ttf")}:text='${esc(stripText)}':fontsize=${FS}:fontcolor=white@0.85:box=1:boxcolor=black@0.72:` +
      `boxborderw=${PB}|${PB + G + MW + PB}|${PB}|${PB}:x=w-tw-${M + PB + G + MW}:y=${stripY}[c0]`);
    g.push(`[c0][mk]overlay=${rw - M - PB - MW}:${markY}:format=auto,format=rgba[out]`);
  } else {
    g.push(`[b${n}][mk]overlay=${rw - M - MW}:${markY}:format=auto[c0]`);
    const shadow = `shadowcolor=black@0.55:shadowx=${Math.max(1, Math.round(F2 / 10))}:shadowy=${Math.max(1, Math.round(F2 / 10))}`;
    g.push(`[c0]drawtext=${fontArg("segoeuisl.ttf")}:text='${esc("V I V I D   V I S U A L S")}':fontsize=${F1}:fontcolor=white@0.85:${shadow}:x=w-tw-${M}:y=${line1Y},` +
      `drawtext=${fontArg("segoeui.ttf")}:text='${esc(label)}':fontsize=${F2}:fontcolor=white@0.7:${shadow}:x=w-tw-${M}:y=${line2Y},format=rgba[out]`);
  }
  ff(["-v", "error", "-y", "-i", tileSrc, "-i", cornerSrc, "-filter_complex", g.join(";"), "-map", "[out]", "-frames:v", "1", "-update", "1", out]);
  return { out, tiles: tiles.length, logoWidth: LW };
}

// master -> H.264 review copy, clean or watermarked (or one PNG still with --still).
export function makeReview(master, { out, width, height, still, logoDir, watermark = watermarkOn() } = {}) {
  const stem = path.basename(master).replace(/_\d+x\d+_\d+p_P4444\.mov$/i, "").replace(/\.[^.]+$/, "");
  if (!width || !height) {
    const p = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", master], { encoding: "utf8" });
    [width, height] = p.stdout.trim().split(",").map(Number);
  }
  const { rw, rh } = reviewSize(width, height);
  out = out || path.join(path.dirname(master), `${stem}_1080p_h264.mp4`);
  if (!watermark) {
    const sc = `scale=${rw}:${rh}:flags=lanczos`;
    if (still != null) ff(["-v", "error", "-y", "-ss", String(still), "-i", master, "-vf", `${sc},format=rgb24`, "-frames:v", "1", "-update", "1", out]);
    else ff(["-v", "error", "-y", "-i", master, "-vf", `${sc},format=yuv420p`, "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", "-an", out]);
    return { review: out, width: rw, height: rh, watermark: false };
  }
  const overlay = path.join(os.tmpdir(), `vivid_wm_${process.pid}_${rw}x${rh}.png`);
  const ov = buildOverlay({ rw, rh, label: shotLabel(stem), shortLabel: shotLabel(stem, true), out: overlay, logoDir });
  const base = `[0]scale=${rw}:${rh}:flags=lanczos[v];[v][1]overlay=0:0:format=auto:shortest=1,format=yuv420p`;
  try {
    if (still != null) {
      // A still: the overlay isn't looped (a looped image past the clip's end never stops), and the
      // moment is clamped inside the clip.
      const d = +spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", master], { encoding: "utf8" }).stdout.trim() || 0;
      const t = Math.max(0, Math.min(still, d - 0.1));
      ff(["-v", "error", "-y", "-ss", String(t), "-i", master, "-i", overlay, "-filter_complex",
        `[0]scale=${rw}:${rh}:flags=lanczos[v];[v][1]overlay=0:0:format=auto:eof_action=repeat,format=rgb24`, "-frames:v", "1", "-update", "1", out]);
    } else ff(["-v", "error", "-y", "-i", master, "-loop", "1", "-i", overlay, "-filter_complex", base,
      "-c:v", "libx264", "-crf", "16", "-preset", "slow", "-movflags", "+faststart", "-an", out]);
  } finally { fs.rmSync(overlay, { force: true }); }
  return { review: out, width: rw, height: rh, tiles: ov.tiles, watermark: true };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const out = get("--out"), still = get("--still"), logoDir = get("--logo-dir");
  const watermark = args.includes("--watermark") ? true : args.includes("--clean") ? false : undefined;
  const master = args.find((a) => !a.startsWith("--"));
  if (!master) { console.error("usage: node scripts/watermark.mjs <master.mov> [--out file] [--still seconds] [--logo-dir dir] [--watermark|--clean]"); process.exit(2); }
  try { console.log(JSON.stringify(makeReview(master, { out, still: still != null ? +still : undefined, logoDir, ...(watermark != null ? { watermark } : {}) }), null, 2)); }
  catch (e) { console.error(e.message); process.exit(1); }
}
