#!/usr/bin/env node
// NE27 content tracker audit (clients/BFS/NE27_ORG_AUDIT.md §3.3–3.4). Agent B, 17 Dec 2026.
//
// The registry (clients/BFS/ne27_registry.json) is the source of truth. This script checks every
// system against it, so nobody has to remember which pages or folders to look in.
//
//   node scripts/ne27-audit.mjs figma-code > <scratch>/ne27_figma_audit.js
//       Prints a read-only script for the Figma MCP `use_figma` tool. Run it there and save the
//       returned JSON (e.g. <scratch>/ne27_figma.json).
//   node scripts/ne27-audit.mjs check [--figma f.json] [--frameio f.json] [--sheet s.json]
//       Always checks the local and Drive clip backups. Add the Figma result, the Frame.io
//       `read_assets list_folder_children` result for the Content Tracker folder, and the Sheets
//       `get_values Tracker!A1:G15` result to check those too. Exit code 1 if anything FAILs.
//   node scripts/ne27-audit.mjs doors <video.mp4> [--fps 5] [--hold 1] [--detail 20] [--still 3] [--sheet out.png]
//       Time-sampled hallway door check. Samples both Forum door zones at --fps and flags any run
//       of at least --hold seconds where the zone shows detailed content (std dev >= --detail) that
//       isn't moving (mean change between samples <= --still): text or a logo parked over a door.
//       Content passing through is fine. --sheet writes a contact sheet of both crops (2 per second)
//       for a human look. Works on 4032x1024 Figma exports and on 3x masters.

import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const REG_PATH = path.join(ROOT, 'clients/BFS/ne27_registry.json');
const reg = JSON.parse(fs.readFileSync(REG_PATH, 'utf8'));

const args = process.argv.slice(2);
const cmd = args.shift();
const opt = (name, dflt) => {
  const i = args.indexOf('--' + name);
  return i >= 0 && i + 1 < args.length ? args[i + 1] : dflt;
};

const results = [];
const add = (level, area, msg) => results.push({ level, area, msg });

function rendersDir() {
  if (process.env.NE27_RENDERS) return process.env.NE27_RENDERS;
  const local = path.join(ROOT, 'CLAUDE.local.md');
  if (fs.existsSync(local)) {
    const m = fs.readFileSync(local, 'utf8').match(/Master renders folder:\s*(.+)/);
    if (m) return m[1].trim();
  }
  return path.join(os.homedir(), 'MotionPipeline', 'renders');
}
function driveMount() {
  if (process.env.NE27_DRIVE) return process.env.NE27_DRIVE;
  const g = 'G:/My Drive/VividWorkspace_Delivery';
  return fs.existsSync(g) ? g : null;
}
const readJson = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));
const clipRows = () => reg.rows.filter((r) => r.clip);
const folderName = (r) => `${r.id} ${r.display || r.theme}`;

// ---------------------------------------------------------------- backups (local + Drive)
function checkBackups() {
  const local = path.join(rendersDir(), 'BFSNE27_Tracker');
  const drive = driveMount();
  if (!drive) add('INFO', 'drive', 'Drive mount not found (set NE27_DRIVE); Drive backup not checked');
  for (const r of clipRows()) {
    const f = r.clip.file_name;
    const lp = path.join(local, folderName(r), f);
    if (!fs.existsSync(lp)) add('FAIL', 'local', `${r.id}: missing ${lp}`);
    if (drive) {
      const dp = path.join(drive, 'BFSNE27_Tracker', folderName(r), f);
      if (!fs.existsSync(dp)) add('FAIL', 'drive', `${r.id}: missing BFSNE27_Tracker/${folderName(r)}/${f}`);
    }
  }
  // Anything newer than the registry in a row folder means the registry is behind.
  if (fs.existsSync(local)) {
    for (const r of clipRows()) {
      const dir = path.join(local, folderName(r));
      if (!fs.existsSync(dir)) continue;
      for (const f of fs.readdirSync(dir)) {
        const m = f.match(/ v(\d{3})\.mp4$/);
        if (m && 'v' + m[1] > r.clip.version) add('WARN', 'local', `${r.id}: ${f} is newer than the registry's ${r.clip.version}`);
      }
    }
  }
}

// ---------------------------------------------------------------- Frame.io Content Tracker folder
function checkFrameio(file) {
  const j = readJson(file);
  const items = (j.result?.items || j.items || j).filter((x) => x.type === 'file' || x.name);
  const byName = new Map(items.map((x) => [x.name, x]));
  const expected = new Set();
  for (const r of clipRows()) {
    expected.add(r.clip.file_name);
    const it = byName.get(r.clip.file_name);
    if (!it) { add('FAIL', 'frameio', `${r.id}: ${r.clip.file_name} not in the Content Tracker folder`); continue; }
    if (it.id !== r.clip.frameio_file_id) add('FAIL', 'frameio', `${r.id}: file id ${it.id} != registry ${r.clip.frameio_file_id}`);
    if (r.clip.bytes && it.file_size !== r.clip.bytes) add('WARN', 'frameio', `${r.id}: ${it.file_size} bytes, registry says ${r.clip.bytes}`);
  }
  for (const it of items) if (!expected.has(it.name)) add('FAIL', 'frameio', `extra item in the shared Content Tracker folder (clients can see it): ${it.name}`);
}

// ---------------------------------------------------------------- tracker Sheet
function checkSheet(file) {
  const j = readJson(file);
  const rows = j.values || j;
  const col = (c) => c.charCodeAt(0) - 65;
  for (const r of reg.rows) {
    const n = reg.sheet.row_of[r.id];
    const v = rows[n - 1] || [];
    if (v[col('A')] !== r.id) add('FAIL', 'sheet', `row ${n}: ID "${v[col('A')]}" should be ${r.id}`);
    if ((v[col('G')] || '') !== r.sheet_status) add('FAIL', 'sheet', `${r.id}: Status "${v[col('G')] || ''}" should be "${r.sheet_status}"`);
    const video = v[col('D')] || '';
    if (r.clip && !video.includes(r.clip.version)) add('FAIL', 'sheet', `${r.id}: Video "${video}" should show ${r.clip.version}`);
    if (!r.clip && video) add('WARN', 'sheet', `${r.id}: Video "${video}" but the registry has no clip`);
  }
}

// ---------------------------------------------------------------- Figma (result of figma-code)
function checkFigma(file) {
  const j = readJson(file);
  for (const i of j.issues || []) add(i.level, 'figma', i.msg);
  for (const u of j.unlisted || []) add('WARN', 'figma', `hallway-size frame not in the registry: ${u.name} (${u.id}, page ${u.page})`);
  for (const nt of j.notes || []) add('WARN', 'board', `new review note in ${nt.where}: "${nt.text.slice(0, 80)}" (copy it to NE27_BOARD_NOTES.md, then clear the box)`);
  add('INFO', 'figma', `${(j.hallway || []).length} hallway frames checked for door guides and resting text`);
}

function figmaCode() {
  const lite = {
    pages: reg.figma.pages,
    parked: reg.figma.pages.parked,
    dz: reg.hallway.door_zones,
    size: reg.hallway.frame_size,
    hall: reg.hallway.live_frames.map((f) => ({ id: f.id, name: f.name, page: f.page, row: f.row })),
    rows: reg.rows.map((r) => ({
      id: r.id,
      frames: [...r.confirmed, ...r.candidates].map((f) => ({ id: f.id, page: f.page, name: f.name })),
      parked: r.parked,
      board: r.board,
    })),
  };
  return `// NE27 audit, read-only. Generated by scripts/ne27-audit.mjs figma-code on ${new Date().toISOString().slice(0, 10)}.
const R = ${JSON.stringify(lite)};
const out = { issues: [], hallway: [], unlisted: [], notes: [] };
const issue = (level, msg) => out.issues.push({ level, msg });
const pageOf = (n) => { let p = n; while (p && p.type !== 'PAGE') p = p.parent; return p; };
const sectionOf = (n) => { let p = n.parent; while (p && p.type !== 'SECTION' && p.type !== 'PAGE') p = p.parent; return p && p.type === 'SECTION' ? p : null; };
const shown = (n, stop) => { for (let p = n; p && p !== stop; p = p.parent) { if (p.visible === false) return false; if ('opacity' in p && p.opacity === 0) return false; } return true; };
const inGuides = (n, stop) => { for (let p = n.parent; p && p !== stop; p = p.parent) if (/^GUIDES/.test(p.name)) return true; return false; };
for (const pg of figma.root.children) await pg.loadAsync();
const near = (a, b) => Math.abs(a - b) <= 2;
const liveIds = new Set(R.hall.map((f) => f.id));
for (const f of R.hall) {
  const n = await figma.getNodeByIdAsync(f.id);
  if (!n) { issue('FAIL', 'hallway ' + f.row + ': frame ' + f.id + ' (' + f.name + ') is missing'); continue; }
  const pg = pageOf(n);
  if (pg.id !== f.page) issue('FAIL', f.row + ': ' + n.name + ' is on page ' + pg.name + ', registry says ' + f.page);
  if (n.name !== f.name) issue('WARN', f.row + ': ' + f.id + ' renamed to ' + n.name + ' (registry: ' + f.name + ')');
  const fb = n.absoluteBoundingBox; const rec = { id: f.id, name: n.name, guides: true, texts: [] };
  for (const [k, z] of Object.entries(R.dz)) {
    const g = n.findOne((x) => x.name === k + '_GUIDE_DoorCutout');
    const b = g && g.absoluteBoundingBox;
    if (!b || !near(b.x - fb.x, z.x[0]) || !near(b.x - fb.x + b.width, z.x[1]) || !near(b.y - fb.y, z.y[0])) {
      rec.guides = false; issue('FAIL', f.row + ': ' + n.name + ' has no Forum-spec ' + k + '_GUIDE_DoorCutout');
    }
  }
  for (const t of n.findAll((x) => x.type === 'TEXT')) {
    if (inGuides(t, n) || !shown(t, n) || !t.absoluteBoundingBox) continue;
    const b = t.absoluteBoundingBox; const x0 = b.x - fb.x, x1 = x0 + b.width, y0 = b.y - fb.y, y1 = y0 + b.height;
    for (const [k, z] of Object.entries(R.dz)) if (x1 > z.x[0] && x0 < z.x[1] && y1 > z.y[0] && y0 < z.y[1]) {
      rec.texts.push({ id: t.id, door: k, text: t.characters.slice(0, 40) });
      issue('WARN', f.row + ': ' + n.name + ' text "' + t.characters.slice(0, 40) + '" sits over the ' + k + ' door at rest (' + t.id + ')');
    }
  }
  out.hallway.push(rec);
}
const skip = new Set([R.pages.parked, R.pages.content_board, R.pages.review_board_archive]);
for (const pg of figma.root.children) {
  if (skip.has(pg.id)) continue;
  const tops = [];
  for (const c of pg.children) { if (c.type === 'SECTION') tops.push(...c.children); else tops.push(c); }
  for (const c of tops) if (c.type === 'FRAME' && Math.round(c.width) === R.size[0] && Math.round(c.height) === R.size[1] && !liveIds.has(c.id))
    out.unlisted.push({ id: c.id, name: c.name, page: pg.name });
}
for (const r of R.rows) {
  for (const f of r.frames) {
    const n = await figma.getNodeByIdAsync(f.id);
    if (!n) { issue('FAIL', r.id + ': frame ' + f.id + ' (' + f.name + ') is missing'); continue; }
    if (pageOf(n).id !== f.page) issue('FAIL', r.id + ': ' + n.name + ' is on page ' + pageOf(n).name + ', registry says ' + f.page);
  }
  for (const id of r.parked) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n) issue('WARN', r.id + ': parked frame ' + id + ' not found');
    else if (pageOf(n).id !== R.parked) issue('FAIL', r.id + ': ' + n.name + ' should be parked but is on page ' + pageOf(n).name);
  }
  if (r.board) for (const id of r.board.copies) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n) { issue('FAIL', r.id + ': board copy ' + id + ' is missing'); continue; }
    const s = sectionOf(n);
    if (!s || s.id !== r.board.section) issue('WARN', r.id + ': board copy ' + n.name.slice(0, 60) + ' is outside section ' + r.board.section);
  }
}
const board = await figma.getNodeByIdAsync(R.pages.content_board);
for (const t of board.findAll((x) => x.type === 'TEXT' && x.name === 'Notes_Text')) {
  const s = t.characters.trim();
  if (s && !/^Type review notes/i.test(s)) { const sec = sectionOf(t); out.notes.push({ id: t.id, where: sec ? sec.name : t.parent.name, text: s }); }
}
return out;
`;
}

// ---------------------------------------------------------------- time-sampled door check
function doors(video) {
  if (!video || !fs.existsSync(video)) { console.error('usage: ne27-audit.mjs doors <video.mp4>'); process.exit(2); }
  const fps = Number(opt('fps', 5)), hold = Number(opt('hold', 1)), detail = Number(opt('detail', 20)), still = Number(opt('still', 3));
  const probe = spawnSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height:format=duration', '-of', 'json', video], { encoding: 'utf8' });
  const pj = JSON.parse(probe.stdout);
  const W = pj.streams[0].width, H = pj.streams[0].height, dur = Number(pj.format.duration);
  const k = W / reg.hallway.frame_size[0];
  if (Math.abs(H / reg.hallway.frame_size[1] - k) > 0.01) { console.error(`not a hallway-shaped video (${W}x${H})`); process.exit(2); }
  const SW = 128, SH = 81; // sample size of each crop (door zones are about 404x256 in frame space)
  const crop = (z) => `crop=${Math.round((z.x[1] - z.x[0]) * k)}:${Math.round((z.y[1] - z.y[0]) * k)}:${Math.round(z.x[0] * k)}:${Math.round(z.y[0] * k)}`;
  let bad = false; const allHolds = [];
  console.log(`${path.basename(video)}: ${W}x${H}, ${dur.toFixed(2)} s, sampled at ${fps} fps; flag = detail >= ${detail} and change <= ${still} for >= ${hold} s`);
  for (const [name, z] of Object.entries(reg.hallway.door_zones)) {
    const r = spawnSync('ffmpeg', ['-v', 'error', '-i', video, '-vf', `fps=${fps},${crop(z)},scale=${SW}:${SH},format=gray`, '-f', 'rawvideo', '-'], { maxBuffer: 1 << 30 });
    if (r.status !== 0) { console.error(String(r.stderr)); process.exit(2); }
    const buf = r.stdout, N = SW * SH, frames = Math.floor(buf.length / N);
    let prev = null, run = 0, runStart = 0, maxRun = 0; const runs = [];
    const close = (endIdx) => { if (run / fps >= hold) runs.push([runStart / fps, endIdx / fps]); run = 0; };
    for (let i = 0; i < frames; i++) {
      const f = buf.subarray(i * N, (i + 1) * N);
      let s = 0, s2 = 0, d = 0;
      for (let p = 0; p < N; p++) { const v = f[p]; s += v; s2 += v * v; if (prev) d += Math.abs(v - prev[p]); }
      const sd = Math.sqrt(Math.max(0, s2 / N - (s / N) ** 2)), md = prev ? d / N : 999;
      if (sd >= detail && md <= still) { if (run === 0) runStart = i; run++; maxRun = Math.max(maxRun, run); }
      else close(i);
      prev = f;
    }
    close(frames);
    for (const [a, b] of runs) allHolds.push([name, (a + b) / 2]);
    if (runs.length) { bad = true; console.log(`  ${name} door: HOLD ${runs.map(([a, b]) => `${a.toFixed(1)}-${b.toFixed(1)} s`).join(', ')}`); }
    else console.log(`  ${name} door: clear (longest still+detailed run ${(maxRun / fps).toFixed(1)} s)`);
  }
  const sheet = opt('sheet');
  if (sheet) {
    const per = 2, cols = 8, rows = Math.max(1, Math.ceil((dur * per) / cols));
    const dz = reg.hallway.door_zones;
    const fc = `[0:v]fps=${per},split[a][b];[a]${crop(dz.W)},scale=202:128[w];[b]${crop(dz.S)},scale=202:128[s];[w][s]hstack,drawbox=x=201:y=0:w=2:h=128:color=red@0.8:t=fill,tile=${cols}x${rows}:padding=4`;
    const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', video, '-filter_complex', fc, '-frames:v', '1', sheet]);
    console.log(r.status === 0 ? `  contact sheet (W | S, ${per} per second, left to right): ${sheet}` : `  contact sheet failed: ${r.stderr}`);
    // One full frame per hold, door zones outlined in red, so a person can tell text from a background photo.
    const box = (z) => `drawbox=x=${Math.round(z.x[0] / 2)}:y=${Math.round(z.y[0] / 2)}:w=${Math.round((z.x[1] - z.x[0]) / 2)}:h=${Math.round((z.y[1] - z.y[0]) / 2)}:color=red:t=3`;
    for (const [door, t] of allHolds) {
      const out = sheet.replace(/\.png$/i, '') + `_hold_${door}_${t.toFixed(1)}s.png`;
      const g = spawnSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(t), '-i', video, '-frames:v', '1', '-vf', `scale=${reg.hallway.frame_size[0] / 2}:${reg.hallway.frame_size[1] / 2},${box(dz.W)},${box(dz.S)}`, out]);
      if (g.status === 0) console.log(`  hold frame: ${out}`);
    }
  }
  console.log(bad ? 'DOORS: HOLD found. Look at those times: text or a logo held over a door fails; a full-bleed photo behind the door is fine' : 'DOORS: clear');
  process.exit(bad ? 1 : 0);
}

// ---------------------------------------------------------------- main
if (cmd === 'figma-code') {
  process.stdout.write(figmaCode());
} else if (cmd === 'check') {
  checkBackups();
  if (opt('frameio')) checkFrameio(opt('frameio')); else add('INFO', 'frameio', 'not checked (pass --frameio)');
  if (opt('sheet')) checkSheet(opt('sheet')); else add('INFO', 'sheet', 'not checked (pass --sheet)');
  if (opt('figma')) checkFigma(opt('figma')); else add('INFO', 'figma', 'not checked (pass --figma)');
  const order = { FAIL: 0, WARN: 1, INFO: 2 };
  results.sort((a, b) => order[a.level] - order[b.level]);
  for (const r of results) console.log(`${r.level.padEnd(4)} [${r.area}] ${r.msg}`);
  const fails = results.filter((r) => r.level === 'FAIL').length, warns = results.filter((r) => r.level === 'WARN').length;
  console.log(`\nNE27 audit (registry ${reg.updated}): ${fails} FAIL, ${warns} WARN`);
  process.exit(fails ? 1 : 0);
} else if (cmd === 'doors') {
  doors(args.find((a) => !a.startsWith('--') && !['fps', 'hold', 'detail', 'still', 'sheet'].includes(a) && fs.existsSync(a)));
} else {
  console.log('usage: node scripts/ne27-audit.mjs figma-code | check [--figma f] [--frameio f] [--sheet f] | doors <video> [--sheet out.png]');
  process.exit(2);
}
