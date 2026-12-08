#!/usr/bin/env node
// One-shot automated pipeline for a shot that has passed V2, run on the render machine.
//
//   node scripts/pipeline.mjs <JOB_S##_Name_v###> [--size WxH] [--fps 30] [--scale 2] [--deliver] [--log] [--v3-exception "<who approved, why>"]
// --v3-exception: a human-approved V3 exception (VALIDATION.md). A V3 FAIL is recorded and the run carries on;
// the approval text goes into the log entry. Never pass it without the human's explicit OK for that shot.
//
// Master size and fps come from --size/--fps, else jobs/specs.json for the JOB, else --scale (2) x the frame at
// 30 fps (scripts/spec.mjs). The Figma frame needs the master's aspect ratio; over 4096 px, build it at half size.
//
// Expects in the exports folder (default %USERPROFILE%/MotionPipeline/exports):
//   <stem>.scene.json   from figma/scene-dump.js via the Figma MCP `use_figma` tool
//   <stem>.assets/      only if the scene lists images: the Figma MCP `download_assets` files, named <imageHash>.<ext>
// and in the v3 folder (default %USERPROFILE%/MotionPipeline/v3):
//   <stem>.figma.mp4    from the Figma MCP `export_video` tool (shot frame, same fps, quality high, 1x)
// Both of those are agent steps (MCP tools), so the agent runs them first; see scripts/README.md.
//
// Stages: scene -> Lottie (stage 3)  ->  V3 automated export match  ->  master + review copy (stage 4)
//         ->  V4 ffprobe check  ->  [--deliver] V5 Drive copy/check/archive/storage
// Stops at the first failing gate. --log writes one ctx `update` entry with every gate result.
// Writes <renders>/<stem>.pipeline.json with the full results.
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { convert } from "./lottie/scene2lottie.mjs";
import { v3check } from "./lottie/v3check.mjs";
import { renderMaster, defaultDirs } from "./render.mjs";
import { v4check } from "./v4check.mjs";
import { deliver } from "./deliver.mjs";
import { resolveSpec, frameWarnings } from "./spec.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const STEM = /^([A-Z0-9]+)_S(\d{2,})_([A-Za-z0-9_]+)_v(\d{3})$/;

function ctxLog(type, title, body) {
  const tmp = path.join(defaultDirs().renders, `.ctxlog-${Date.now()}.md`);
  fs.writeFileSync(tmp, body);
  const r = spawnSync(process.execPath, [path.join(repo, "scripts", "ctx.mjs"), "log", "--type", type, "--title", title, "--body-file", tmp], { encoding: "utf8", cwd: repo });
  fs.rmSync(tmp, { force: true });
  if (r.status !== 0) throw new Error("ctx log failed: " + r.stderr);
  return r.stdout.trim();
}

export async function runPipeline(stem, { size, fps, scale = 2, doDeliver = false, v3Exception = null, dirs = defaultDirs(), log = console.error } = {}) {
  const m = STEM.exec(stem);
  if (!m) throw new Error(`'${stem}' isn't JOB_S##_ShortName_v### (RULES.md)`);
  const spec = resolveSpec(m[1], { size, fps });
  fps = spec.fps;
  const shot = `S${m[2]}`;
  const scenePath = path.join(dirs.exports, `${stem}.scene.json`);
  const lottiePath = path.join(dirs.exports, `${stem}.json`);
  const figmaMp4 = path.join(dirs.v3, `${stem}.figma.mp4`);
  for (const [p, how] of [[scenePath, "run figma/scene-dump.js through use_figma and save the result"],
    [figmaMp4, "run the Figma MCP export_video on the shot frame (fps " + fps + ", quality high) and download it"]]) {
    if (!fs.existsSync(p)) throw new Error(`missing ${p}: ${how}`);
  }
  const res = { stem, shot, spec, startedAt: new Date().toISOString(), gates: {} };
  log(`spec (${spec.source}): ${spec.width ? `${spec.width}x${spec.height}` : `${scale}x frame`} @ ${fps} fps${spec.seconds ? `, ${spec.seconds} s` : ""}`);
  const done = () => { fs.mkdirSync(dirs.renders, { recursive: true }); fs.writeFileSync(path.join(dirs.renders, `${stem}.pipeline.json`), JSON.stringify(res, null, 2)); return res; };

  log("stage 3: scene -> Lottie");
  const { lottie, report } = convert(JSON.parse(fs.readFileSync(scenePath, "utf8")), { fps, assetsDir: path.join(dirs.exports, `${stem}.assets`) });
  fs.writeFileSync(lottiePath, JSON.stringify(lottie));
  res.export = { lottie: lottiePath, ...report };
  res.warnings = frameWarnings({ width: lottie.w, height: lottie.h });
  for (const w of res.warnings) log("WARN " + w);
  if (spec.seconds && Math.abs(lottie.op - lottie.ip - spec.seconds * fps) > 0.5) {
    throw new Error(`the frame is ${(lottie.op - lottie.ip) / fps} s long but the job spec says ${spec.seconds} s: fix the Figma timeline or jobs/specs.json`);
  }

  log("V3: automated export match");
  const v3 = await v3check(lottiePath, figmaMp4, { outDir: path.join(dirs.v3, `${stem}.v3`), log });
  res.gates.V3 = v3;
  if (v3.verdict !== "PASS") {
    if (!v3Exception) { res.stoppedAt = "V3"; return done(); }
    res.v3Exception = v3Exception;
    log("V3 FAIL carried on under a human-approved exception: " + v3Exception);
  }

  log("stage 4: master render");
  const r = await renderMaster(lottiePath, { outDir: dirs.renders, scale, width: spec.width, height: spec.height, log });
  res.render = r;

  log("V4: master check");
  res.gates.V4 = v4check(r.master, { width: spec.width ?? r.width, height: spec.height ?? r.height, fps, frames: spec.seconds ? Math.round(spec.seconds * fps) : r.frames });
  if (res.gates.V4.verdict !== "PASS") { res.stoppedAt = "V4"; return done(); }

  if (doDeliver) {
    log("V5: deliver to Drive");
    res.gates.V5 = deliver(r.master, { log });
    if (res.gates.V5.verdict !== "PASS") { res.stoppedAt = "V5"; return done(); }
  }
  return done();
}

export function summary(res) {
  const L = [];
  const v3 = res.gates.V3, v4 = res.gates.V4, v5 = res.gates.V5;
  if (res.export) L.push(`Export (vivid scene2lottie v2): ${path.basename(res.export.lottie)}, ${res.export.layers} layers, ${res.export.frames} frames @ ${res.export.fps} fps.`);
  if (v3) L.push(`V3 ${v3.verdict} (automated, vs Figma export_video): ${v3.frames} frames, mean SSIM ${v3.meanSsim}, worst SSIM ${v3.worstSsim.ssim} @f${v3.worstSsim.frame}, worst tile diff ${v3.worstTile.diff}/255 @f${v3.worstTile.frame} (limits SSIM >= ${v3.thresholds.minSsim}, tile <= ${v3.thresholds.maxTileDiff}). Checkpoints: ${v3.checkpoints.map((c) => `${c.kind} f${c.frame} ${c.pass ? "pass" : "FAIL"}`).join("; ")}.`);
  if (res.v3Exception) L.push(`V3 exception (human-approved): ${res.v3Exception}.`);
  if (res.spec) L.push(`Spec (${res.spec.source}): ${res.spec.width ? `${res.spec.width}x${res.spec.height}` : "scale x frame"} @ ${res.spec.fps} fps${res.spec.seconds ? `, ${res.spec.seconds} s` : ""}.`);
  if (res.render) L.push(`Master: ${path.basename(res.render.master)} (frame x${res.render.scale}); review copy ${path.basename(res.render.review)}.`);
  if (v4) L.push(`V4 ${v4.verdict}: ${v4.summary}${v4.failures.length ? " | failures: " + v4.failures.join("; ") : ""}.`);
  if (v5) L.push(`V5 ${v5.verdict}${v5.mode === "review" ? " (review copy only; master kept on the render machine)" : ""}: ${v5.link || "(no link)"}${v5.mode !== "review" && v5.review && v5.review.link ? `; watermarked review copy ${v5.review.link}` : ""}${v5.current && v5.current.folder ? `; ${v5.current.folder} updated (+${v5.current.added}/-${v5.current.removed})` : ""}; rclone check ${v5.check ? v5.check.differences + " differences" : "-"}; archived: ${Array.isArray(v5.archived) ? v5.archived.join(", ") || "none" : v5.archived}; storage ${typeof v5.storage === "object" ? v5.storage.percent + "% of " + v5.storage.totalGiB + " GiB" : v5.storage}; Frame.io: ${v5.frameio}.`);
  if (res.stoppedAt) L.push(`STOPPED at ${res.stoppedAt}.`);
  return L.join("\n\n");
}

async function main() {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const size = get("--size"), fps = get("--fps"), scale = +(get("--scale") || 2), v3Exception = get("--v3-exception");
  const doDeliver = args.includes("--deliver"), doLog = args.includes("--log");
  const stem = args.find((a) => !a.startsWith("--"));
  if (!stem) { console.error("usage: node scripts/pipeline.mjs <JOB_S##_Name_v###> [--size WxH] [--fps 30] [--scale 2] [--deliver] [--log]"); process.exit(2); }
  const res = await runPipeline(stem, { size, fps, scale, doDeliver, v3Exception });
  const text = summary(res);
  console.log(text);
  if (doLog) {
    const v3w = res.v3Exception ? "V3 exception" : "V3";
    const v = res.stoppedAt ? `stopped at ${res.stoppedAt}` : res.gates.V5 ? `${v3w}, V4, V5 PASS` : `${v3w}, V4 PASS`;
    console.log(ctxLog(res.stoppedAt ? "issue" : "update", `Pipeline ${res.shot} ${stem.slice(-4)}: ${v}`, text + "\n"));
  }
  process.exit(res.stoppedAt ? 1 : 0);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => { console.error(e.stack || e.message); process.exit(1); });
}
