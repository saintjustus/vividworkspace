#!/usr/bin/env node
// Gate V4 (master check), run on the render machine.
//
//   node scripts/v4check.mjs <master.mov> [--width 3840] [--height 2160] [--fps 30] [--frames N]
//
// Runs the ffprobe command from docs/VALIDATION.md and checks codec, profile, alpha, size, rate, frame
// count and the RULES.md master file name. Exit 0 = PASS.
//
// Pixel format: ffmpeg 6+ decodes every ProRes 4444 stream as 12-bit (yuva444p12le), even one encoded from
// yuva444p10le (tested with ffmpeg 9.1 on 2026-12-03). So `yuva444p10le` or `yuva444p12le` both pass; what
// matters for the spec is the "yuva" (an alpha plane is present) and 4444.
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const MASTER_NAME = /^([A-Z0-9]+)_S(\d{2,})_([A-Za-z0-9]+(?:_[A-Za-z0-9]+)*)_v(\d{3})_(\d+)x(\d+)_(\d+)p_P4444\.mov$/;

export function v4check(master, expect = {}) {
  const r = spawnSync("ffprobe", ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,profile,width,height,r_frame_rate,pix_fmt,nb_frames", "-of", "default=nw=1", master], { encoding: "utf8" });
  if (r.status !== 0) throw new Error("ffprobe failed: " + r.stderr);
  const probe = Object.fromEntries(r.stdout.trim().split(/\r?\n/).map((l) => l.split("=")));
  const name = path.basename(master);
  const nm = MASTER_NAME.exec(name);
  const [num, den] = String(probe.r_frame_rate).split("/").map(Number);
  const fps = den ? num / den : num;
  const checks = [
    ["file name follows RULES.md", !!nm, name],
    ["codec_name=prores", probe.codec_name === "prores", probe.codec_name],
    ["profile=4444 (or 4444 XQ)", /^4444( XQ)?$/.test(probe.profile), probe.profile],
    ["pix_fmt has alpha (yuva444p10le/12le)", /^yuva444p1[02]le$/.test(probe.pix_fmt), probe.pix_fmt],
    [`width=${expect.width ?? (nm && nm[5])}`, +probe.width === +(expect.width ?? (nm && nm[5])), probe.width],
    [`height=${expect.height ?? (nm && nm[6])}`, +probe.height === +(expect.height ?? (nm && nm[6])), probe.height],
    [`fps=${expect.fps ?? (nm && nm[7])}`, Math.abs(fps - +(expect.fps ?? (nm && nm[7]))) < 1e-6, probe.r_frame_rate],
  ];
  if (expect.frames) checks.push([`nb_frames=${expect.frames}`, +probe.nb_frames === +expect.frames, probe.nb_frames]);
  const failures = checks.filter((c) => !c[1]).map((c) => `${c[0]} (got ${c[2]})`);
  return { gate: "V4", master, verdict: failures.length ? "FAIL" : "PASS", probe, failures,
    summary: Object.entries(probe).map(([k, v]) => `${k}=${v}`).join(", ") };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const expect = { width: get("--width"), height: get("--height"), fps: get("--fps"), frames: get("--frames") };
  Object.keys(expect).forEach((k) => expect[k] === undefined && delete expect[k]);
  if (!args[0]) { console.error("usage: node scripts/v4check.mjs <master.mov> [--width W] [--height H] [--fps F] [--frames N]"); process.exit(2); }
  const res = v4check(args[0], expect);
  console.log(JSON.stringify(res, null, 2));
  process.exit(res.verdict === "PASS" ? 0 : 1);
}
