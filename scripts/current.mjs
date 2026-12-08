#!/usr/bin/env node
// Keeps the "Current-" shortcut folders on Drive in step with the delivery folders (render machine only).
//
//   node scripts/current.mjs [--job JOB] [--remote vivid-drive:VividWorkspace_Delivery] [--dry-run]
//
// For every job folder at the top of the delivery root (names starting with "_" are skipped), it finds the
// latest version (v###) of each shot among the files at the top of that folder (never _archive) and makes
// <root>/_Current/Current-<JOB>/ hold exactly one Drive shortcut per file of that version (master and review
// copy). Shortcuts to older versions, or with a stale target, are removed; removing a shortcut never touches
// the file it points to. Real files found in a Current- folder are left alone and reported.
// Each folder is named with the range of shots it links, e.g. "Current-BFSNE27HALL (S01 to S36)", and is renamed
// in place (same folder ID, so links keep working) when the range changes. In "review" delivery mode
// (jobs/delivery.json) only the watermarked review copies get shortcuts.
// Uses `rclone backend shortcut`, which works under the drive.file scope. Never runs `rclone link`.
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const DEFAULT_REMOTE = "vivid-drive:VividWorkspace_Delivery";
export const CURRENT_DIR = "_Current";
const VERSIONED = /^(.+)_v(\d{3})_(.+)$/;
const REVIEW_COPY = /_1080p_h264\.mp4$/;
const SHOT = /_S(\d{2,3})_/;

/** "Current-JOB (S01 to S36)" from the shot numbers in a list of file names; "Current-JOB" when there are none. */
export function currentFolderName(job, names) {
  const n = names.map((x) => SHOT.exec(x)).filter(Boolean).map((m) => +m[1]).sort((a, b) => a - b);
  if (!n.length) return `Current-${job}`;
  const p = (x) => "S" + String(x).padStart(2, "0");
  const lo = n[0], hi = n[n.length - 1];
  return `Current-${job} (${lo === hi ? p(lo) : `${p(lo)} to ${p(hi)}`})`;
}
const DELIVERY_FILE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "jobs", "delivery.json");

/** "review" (watermarked review copy only) or "full" (master + review copy), per jobs/delivery.json. */
export function deliveryMode(job) {
  try { const d = JSON.parse(fs.readFileSync(DELIVERY_FILE, "utf8")); return d[job] || d.default || "full"; }
  catch { return "full"; }
}

function rclone(args, { allowFail = false } = {}) {
  const r = spawnSync("rclone", args, { encoding: "utf8", maxBuffer: 64 << 20 });
  if (r.error) throw new Error("rclone not found: " + r.error.message);
  if (r.status !== 0 && !allowFail) throw new Error(`rclone ${args[0]} failed (${r.status}): ${(r.stderr || "").slice(0, 1500)}`);
  return r;
}
const lsjson = (p, extra = []) => {
  const r = rclone(["lsjson", p, "--no-mimetype", ...extra], { allowFail: true });
  return r.status === 0 ? JSON.parse(r.stdout) : null;
};
// rclone reports a Drive shortcut's ID as "<target id>\t<shortcut id>"; a plain file has no tab.
const splitId = (id = "") => { const [a, b] = id.split("\t"); return b ? { own: b, target: a } : { own: a, target: null }; };

/** Latest version of each shot in a list of file entries: Map name -> file ID. */
export function latestFiles(entries) {
  const best = new Map();
  for (const e of entries) {
    const m = VERSIONED.exec(e.Name);
    if (!m) continue;
    const v = +m[2];
    if (!best.has(m[1]) || v > best.get(m[1])) best.set(m[1], v);
  }
  const keep = new Map();
  for (const e of entries) {
    const m = VERSIONED.exec(e.Name);
    if (m && +m[2] === best.get(m[1])) keep.set(e.Name, splitId(e.ID).own);
  }
  return keep;
}

export function syncCurrent({ remote = DEFAULT_REMOTE, job = null, dryRun = false, log = () => {} } = {}) {
  const [rname, rootPath] = remote.split(/:(.*)/s);
  const rel = (p) => (rootPath ? `${rootPath}/${p}` : p);
  const jobs = job ? [job] : (lsjson(remote, ["--dirs-only"]) || []).map((d) => d.Name).filter((n) => !n.startsWith("_"));
  const report = { remote, dryRun, jobs: [] };
  const existing = lsjson(`${remote}/${CURRENT_DIR}`, ["--dirs-only"]) || [];

  for (const j of jobs) {
    const top = (lsjson(`${remote}/${j}`, ["--files-only"]) || []).filter((e) => !splitId(e.ID).target);
    // In "review" mode (jobs/delivery.json) only the watermarked review copies get shortcuts.
    const mode = deliveryMode(j);
    const want = latestFiles(mode === "review" ? top.filter((e) => REVIEW_COPY.test(e.Name)) : top);
    const wantName = currentFolderName(j, [...want.keys()]);
    // Find this job's folder whatever its range label says; rename it in place when the range changed.
    const old = existing.find((d) => d.Name === `Current-${j}` || d.Name.startsWith(`Current-${j} (`));
    let folder = old ? old.Name : wantName;
    if (old && old.Name !== wantName) {
      log(`rename ${CURRENT_DIR}/${old.Name} -> ${wantName}`);
      if (!dryRun) { rclone(["moveto", `${remote}/${CURRENT_DIR}/${old.Name}`, `${remote}/${CURRENT_DIR}/${wantName}`]); folder = wantName; }
    }
    const curRel = `${CURRENT_DIR}/${folder}`;
    if (!dryRun) rclone(["mkdir", `${remote}/${curRel}`]);
    const have = lsjson(`${remote}/${curRel}`, ["--files-only"]) || [];
    const r = { job: j, folder, mode, added: [], removed: [], kept: 0, foreign: [] };

    for (const e of have) {
      const { target } = splitId(e.ID);
      if (!target) { r.foreign.push(e.Name); continue; }
      if (want.get(e.Name) === target) { r.kept++; want.delete(e.Name); continue; }
      log(`remove stale shortcut ${curRel}/${e.Name}`);
      if (!dryRun) rclone(["deletefile", `${remote}/${curRel}/${e.Name}`]);
      r.removed.push(e.Name);
    }
    for (const name of [...want.keys()].sort()) {
      log(`shortcut ${j}/${name} -> ${curRel}/`);
      if (!dryRun) rclone(["backend", "shortcut", `${rname}:`, rel(`${j}/${name}`), rel(`${curRel}/${name}`)]);
      r.added.push(name);
    }
    report.jobs.push(r);
  }

  const dirs = lsjson(`${remote}/${CURRENT_DIR}`, ["--dirs-only"]) || [];
  const root = (lsjson(remote, ["--dirs-only", "--include", `/${CURRENT_DIR}/`]) || []).find((d) => d.Name === CURRENT_DIR);
  report.link = root ? `https://drive.google.com/drive/folders/${root.ID}` : null;
  for (const r of report.jobs) {
    const d = dirs.find((x) => x.Name === r.folder);
    r.link = d ? `https://drive.google.com/drive/folders/${d.ID}` : null;
  }
  return report;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const args = process.argv.slice(2);
  const get = (f) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : undefined; };
  const remote = get("--remote"), job = get("--job");
  const dryRun = args.includes("--dry-run");
  try {
    const res = syncCurrent({ remote: remote || undefined, job: job || null, dryRun, log: (m) => console.error(m) });
    console.log(JSON.stringify(res, null, 2));
  } catch (e) { console.error(e.message); process.exit(1); }
}
