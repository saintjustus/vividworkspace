#!/usr/bin/env node
// Depth split: turns one vivid scene dump into one Lottie per layer, so the depth renderer (render/depth.jsx)
// can place every layer on its own Z plane. The Figma frame is not touched.
//
//   node scripts/depth/split.mjs <JOB_S##_Name_v###> [--pad 160] [--exports <dir>]
//
// Input:  <exports>/<stem>.scene.json (figma/scene-dump.js) and <stem>.assets/ (images, as for the pipeline).
// Output: <exports>/<stem>.layers/<viewport>__<layer>.json, one Lottie per layer, and manifest.json.
//
// Viewports: if every direct child of the shot frame is a FRAME (a split screen such as the cylinder's
// L_Half / R_Half), each one is a viewport with its own camera and its children are the layers. Otherwise the
// shot frame is the single viewport and its children are the layers. Each layer's Lottie is the viewport's
// size plus `pad` on every side, with the viewport clip removed, so parallax can show a little past the edge
// before the viewport's own (DOM) clip cuts it. --shapes names vector layers (without the L_/R_ prefix) whose
// outlines go into the manifest in viewport coordinates, so the renderer can keep particles off them. The frame and viewport fills are dropped: the depth renderer
// draws the background itself.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { convert } from "../lottie/scene2lottie.mjs";

const safe = (s) => s.replace(/[^A-Za-z0-9_-]+/g, "_");

export function splitScene(scene, { pad = 160, shapes = [] } = {}) {
  const kids = new Map();
  for (const n of scene.nodes) { if (!kids.has(n.parent)) kids.set(n.parent, []); kids.get(n.parent).push(n); }
  const root = scene.nodes.find((n) => n.id === scene.frame.id);
  const top = kids.get(root.id) || [];
  const split = top.length > 1 && top.every((n) => n.type === "FRAME");
  const viewports = split ? top : [{ ...root, m: [1, 0, 0, 0, 1, 0] }];
  const out = [];
  for (const vp of viewports) {
    const [a, b, vx, c, d, vy] = vp.m;
    if (Math.abs(a - 1) > 1e-3 || Math.abs(d - 1) > 1e-3 || Math.abs(b) > 1e-3 || Math.abs(c) > 1e-3) throw new Error(`viewport ${vp.name} is rotated or scaled; not supported`);
    if (vp.tracks && Object.keys(vp.tracks).length) throw new Error(`viewport ${vp.name} has keyframes; animate its children instead`);
    const layers = [];
    const keep = [];   // vector outlines the renderer uses to keep particles off main objects (e.g. the map's land)
    for (const layer of kids.get(vp.id) || []) {
      const sub = [];
      const add = (n, depth) => {
        const m = [...n.m]; m[2] = Math.round((m[2] - vx + pad) * 1000) / 1000; m[5] = Math.round((m[5] - vy + pad) * 1000) / 1000;
        sub.push({ ...n, depth, m, parent: depth === 1 ? "root" : n.parent });
        const bare = n.name.replace(/^[A-Z]_/, "");
        if (shapes.includes(bare) && Array.isArray(n.paths)) {
          keep.push({ name: bare, layer: layer.name.replace(/^[A-Z]_/, ""), m: [n.m[0], n.m[1], Math.round((n.m[2] - vx) * 1000) / 1000, n.m[3], n.m[4], Math.round((n.m[5] - vy) * 1000) / 1000], paths: n.paths });
        }
        for (const k of kids.get(n.id) || []) add(k, depth + 1);
      };
      add(layer, 1);
      const W = Math.round((vp.w + 2 * pad) * 1000) / 1000, H = Math.round((vp.h + 2 * pad) * 1000) / 1000;
      const rootNode = { id: "root", name: `${vp.name}/${layer.name}`, type: "FRAME", depth: 0, parent: null, m: [1, 0, 0, 0, 1, 0], w: W, h: H, o: vp.o ?? 1, clip: true, fills: [] };
      // The layer's own box and keyframes in viewport coordinates (unpadded), so a shot can derive a camera
      // from a Figma layer's motion (e.g. the map rig's zoom) and move particles with it.
      const base = { m: [layer.m[0], layer.m[1], Math.round((layer.m[2] - vx) * 1000) / 1000, layer.m[3], layer.m[4], Math.round((layer.m[5] - vy) * 1000) / 1000], w: layer.w, h: layer.h, tracks: layer.tracks || null };
      layers.push({
        name: layer.name, base,
        file: `${safe(vp.name)}__${safe(layer.name)}.json`,
        scene: { ...scene, frame: { id: "root", name: rootNode.name, w: W, h: H }, nodes: [rootNode, ...sub] },
      });
    }
    out.push({ name: vp.name, x: vx, y: vy, w: vp.w, h: vp.h, layers, shapes: keep });
  }
  return { frame: scene.frame, duration: scene.duration, pad, viewports: out };
}

function main(argv) {
  const args = argv.slice(2);
  const get = (f, dflt) => { const i = args.indexOf(f); return i >= 0 ? args.splice(i, 2)[1] : dflt; };
  const pad = Number(get("--pad", 160));
  const shapes = (get("--shapes", "") || "").split(",").filter(Boolean);
  const exportsDir = get("--exports", path.join(os.homedir(), "MotionPipeline", "exports"));
  const stem = args[0];
  if (!stem) { console.error("usage: node scripts/depth/split.mjs <JOB_S##_Name_v###> [--pad 160] [--shapes Layer_A,Layer_B] [--exports dir]"); process.exit(2); }
  const scene = JSON.parse(fs.readFileSync(path.join(exportsDir, `${stem}.scene.json`), "utf8"));
  const assetsDir = path.join(exportsDir, `${stem}.assets`);
  const outDir = path.join(exportsDir, `${stem}.layers`);
  fs.rmSync(outDir, { recursive: true, force: true });
  fs.mkdirSync(outDir, { recursive: true });
  const s = splitScene(scene, { pad, shapes });
  const manifest = { stem, frame: { w: s.frame.w, h: s.frame.h, name: s.frame.name }, duration: s.duration, fps: 30, pad, viewports: [] };
  let n = 0;
  for (const vp of s.viewports) {
    const mv = { name: vp.name, x: vp.x, y: vp.y, w: vp.w, h: vp.h, layers: [], shapes: vp.shapes };
    for (const L of vp.layers) {
      const { lottie, report } = convert(L.scene, { assetsDir, fps: 30 });
      fs.writeFileSync(path.join(outDir, L.file), JSON.stringify(lottie));
      manifest.fps = lottie.fr;
      mv.layers.push({ name: L.name, file: L.file, w: lottie.w, h: lottie.h, base: L.base });
      if (report.notes && report.notes.length) console.log(`${L.file}: ${report.notes.join("; ")}`);
      n++;
    }
    manifest.viewports.push(mv);
  }
  fs.writeFileSync(path.join(outDir, "manifest.json"), JSON.stringify(manifest, null, 1));
  console.log(`${n} layer Lotties in ${outDir}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main(process.argv);
