#!/usr/bin/env node
// Gate V5 delivery to Google Drive (pipeline stage 5), run on the render machine only.
//
//   node scripts/deliver.mjs <master.mov> [--remote vivid-drive:VividWorkspace_Delivery] [--dry-run]
//
// Follows docs/PIPELINE.md stage 5 exactly:
//   1. rclone copy <master> <remote>/<JOB>/              (copy, never move: the local master stays),
//      plus the watermarked review copy <JOB_S##_Name_v###>_1080p_h264.mp4 when it sits next to the master
//   2. rclone check <dir> <remote>/<JOB>/ --one-way --include <name>   -> must report 0 differences
//   3. Archive: earlier versions of the same shot at the top of the job folder move to <JOB>/_archive/
//      (inside Drive, no re-upload; dry run first). Only after 1-2 pass, so the current version is never missing.
//   4. rclone about <remote root> -> storage use; above 80% the caller logs an issue.
// The Drive link is built from the file ID (https://drive.google.com/file/d/<ID>/view). It never runs
// `rclone link` (that makes a file public) and never touches rclone's config or token.
// Frame.io upload isn't automated yet (no project link in PROJECT.md); the report says so.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MASTER_NAME } from "./v4check.mjs";
import { syncCurrent, deliveryMode } from "./current.mjs";
export { deliveryMode };

export const DEFAULT_REMOTE = "vivid-drive:VividWorkspace_Delivery";

function rclone(args, { allowFail = false } = {}) {
  const r = spawnSync("rclone", args, { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.error) throw new Error("rclone not found: " + r.error.message);
  if (r.status !== 0 && !allowFail) throw new Error(`rclone ${args[0]} failed (${r.status}): ${(r.stderr || "").slice(0, 1500)}`);
  return r;
}

export function deliver(master, { remote = DEFAULT_REMOTE, dryRun = false, mode = null, log = () => {} } = {}) {
  const name = path.basename(master);
  const m = MASTER_NAME.exec(name);
  if (!m) throw new Error(`master name doesn't follow RULES.md: ${name}`);
  const [, job, shot, short, ver] = m;
  const jobRemote = `${remote}/${job}/`;
  mode = mode || deliveryMode(job);
  const report = { gate: "V5", master: name, job, remote: jobRemote, dryRun, mode };

  // The watermarked review copy travels with the master when it sits next to it.
  const reviewName = `${job}_S${shot}_${short}_v${ver}_1080p_h264.mp4`;
  const review = path.join(path.dirname(master), reviewName);
  const hasReview = fs.existsSync(review);
  if (mode === "review" && !hasReview) { report.verdict = "FAIL"; report.error = "delivery mode 'review' but no review copy next to the master"; return report; }
  // In review mode only the watermarked review copy goes up; the master stays on the render machine.
  const files = mode === "review" ? [review] : [master, ...(hasReview ? [review] : [])];
  const primary = files[0];
  for (const f of files) {
    log(`copy ${path.basename(f)} -> ${jobRemote}`);
    rclone(["copy", f, jobRemote, ...(dryRun ? ["--dry-run"] : [])]);
  }
  if (dryRun) { report.verdict = "DRY RUN"; return report; }

  for (const f of files) {
    const n = path.basename(f);
    const chk = rclone(["check", path.dirname(f), jobRemote, "--one-way", "--include", n], { allowFail: true });
    const out = (chk.stderr || "") + (chk.stdout || "");
    const diff = /(\d+) differences found/.exec(out);
    const c = { exit: chk.status, differences: diff ? +diff[1] : null, summary: out.trim().split(/\r?\n/).filter((l) => /differences|matching|ERROR/.test(l)).join(" | ") };
    if (f === primary) report.check = c; else report.reviewCheck = c;
    if (chk.status !== 0 || (diff && +diff[1] !== 0)) { report.verdict = "FAIL"; return report; }
  }

  const ls = JSON.parse(rclone(["lsjson", jobRemote, "--files-only", "--no-mimetype", "--include", "/" + name, "--include", "/" + reviewName]).stdout);
  const link = (n) => { const e = ls.find((x) => x.Name === n); return e && e.ID ? `https://drive.google.com/file/d/${e.ID}/view` : null; };
  const entry = ls.find((e) => e.Name === path.basename(primary));
  report.link = link(path.basename(primary));
  report.size = entry ? entry.Size : null;
  report.review = hasReview ? { name: reviewName, link: link(reviewName) } : "no review copy next to the master";
  if (mode === "review") report.masterLocal = master;

  // Archive earlier versions of this shot (any file kind), only those at the top of the job folder.
  const top = JSON.parse(rclone(["lsjson", jobRemote, "--files-only", "--no-mimetype"]).stdout);
  const prefix = `${job}_S${shot}_${short}_v`;
  const older = [...new Set(top.map((e) => e.Name).filter((n) => n.startsWith(prefix))
    .map((n) => n.slice(prefix.length, prefix.length + 3)).filter((v) => /^\d{3}$/.test(v) && +v < +ver))].sort();
  report.archived = [];
  for (const v of older) {
    const filter = `/${prefix}${v}_*`;
    const dry = rclone(["move", jobRemote, `${jobRemote}_archive/`, "--include", filter, "--dry-run"]);
    log(`archive v${v} (dry run): ${(dry.stderr || "").trim().split(/\r?\n/).length} line(s)`);
    rclone(["move", jobRemote, `${jobRemote}_archive/`, "--include", filter]);
    report.archived.push(...top.map((e) => e.Name).filter((n) => n.startsWith(prefix + v + "_")));
  }
  if (!older.length) report.archived = "first version";

  const about = rclone(["about", remote.split(":")[0] + ":", "--json"], { allowFail: true });
  if (about.status === 0) {
    const a = JSON.parse(about.stdout);
    report.storage = { usedGiB: +(a.used / 2 ** 30).toFixed(1), totalGiB: +(a.total / 2 ** 30).toFixed(1), percent: +((a.used / a.total) * 100).toFixed(1) };
    report.storage.over80 = report.storage.percent > 80;
  } else report.storage = "rclone about failed: check drive.google.com/settings/storage";
  // Keep _Current/Current-<JOB>/ pointing at the latest version of each shot. Never fails the delivery.
  try {
    const cur = syncCurrent({ remote, job }).jobs[0];
    report.current = { folder: cur.folder, link: cur.link, added: cur.added.length, removed: cur.removed.length };
  } catch (e) { report.current = "Current- folder sync failed: " + e.message.slice(0, 200); }
  report.frameio = "not automated yet (no Frame.io project link in PROJECT.md)";
  report.verdict = "PASS";
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const remote = get("--remote");
  const dryRun = args.includes("--dry-run");
  const master = args.find((a) => !a.startsWith("--"));
  if (!master) { console.error("usage: node scripts/deliver.mjs <master.mov> [--remote r:path] [--dry-run]"); process.exit(2); }
  try {
    const res = deliver(master, { remote: remote || undefined, dryRun, log: (m) => console.error(m) });
    console.log(JSON.stringify(res, null, 2));
    process.exit(res.verdict === "FAIL" ? 1 : 0);
  } catch (e) { console.error(e.message); process.exit(1); }
}
