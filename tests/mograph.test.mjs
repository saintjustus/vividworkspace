// Unit tests for the mograph renderer (scripts/mograph.mjs, mograph/lib/math.js). Usage: node tests/mograph.test.mjs
// No render here: these check the pure parts (determinism helpers, lint, stems, tile diff, shot meta).
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { rng, hash01, noise3, bezier, BFS_EASE, segment, cubicInOut } from "../mograph/lib/math.js";
import { parseStem, lint, tileDiff, listShots, loadMeta } from "../scripts/mograph.mjs";

let n = 0;
const test = async (name, fn) => { await fn(); n++; console.log("ok -", name); };

await test("rng and hash are deterministic and seed-dependent", () => {
  const a = rng(7), b = rng(7), c = rng(8);
  const sa = Array.from({ length: 5 }, a), sb = Array.from({ length: 5 }, b), sc = Array.from({ length: 5 }, c);
  assert.deepEqual(sa, sb);
  assert.notDeepEqual(sa, sc);
  for (const v of sa) assert.ok(v >= 0 && v < 1);
  assert.equal(hash01(1, 2, 3), hash01(1, 2, 3));
  assert.notEqual(hash01(1, 2, 3), hash01(3, 2, 1));
});
await test("noise3 is smooth, bounded and repeatable", () => {
  assert.equal(noise3(1.25, 2.5, 3.75, 4), noise3(1.25, 2.5, 3.75, 4));
  for (let i = 0; i < 200; i++) { const v = noise3(i * 0.37, i * 0.11, i * 0.07); assert.ok(v >= -1 && v <= 1); }
  assert.ok(Math.abs(noise3(0.5, 0.5, 0.5) - noise3(0.5001, 0.5, 0.5)) < 1e-3);
});
await test("easing: bezier endpoints, BFS curves monotonic", () => {
  const e = bezier(0.45, 0, 0.2, 1);
  assert.equal(e(0), 0); assert.equal(e(1), 1);
  for (const k of Object.keys(BFS_EASE)) {
    let prev = -1;
    for (let i = 0; i <= 100; i++) { const v = BFS_EASE[k](i / 100); assert.ok(v >= prev - 1e-9, k); prev = v; }
  }
  assert.equal(segment(5, 4, 6), 0.5); assert.equal(segment(9, 4, 6), 1);
  assert.equal(cubicInOut(0.5), 0.5);
});
await test("parseStem", () => {
  const s = parseStem("BFSMOGRAPH_S01_MosaicSlogan_v001");
  assert.equal(s.id, "BFSMOGRAPH_S01_MosaicSlogan"); assert.equal(s.version, "001"); assert.equal(s.shot, "S01");
  assert.throws(() => parseStem("BFSMOGRAPH_S01_MosaicSlogan"));
});
await test("lint BLOCKs clocks and randomness, ignores comments", () => {
  const f = path.join(os.tmpdir(), `mograph-lint-${process.pid}.jsx`);
  fs.writeFileSync(f, "// Math.random() is fine in a comment\nconst a = Math.random();\nuseFrame(() => {});\nconst t = Date.now();\nconst ok = rng(1)();\n");
  const issues = lint([f]);
  fs.rmSync(f);
  assert.equal(issues.length, 3);
  assert.ok(issues.every((i) => i.level === "BLOCK"));
});
await test("tileDiff: identical 0, offset measured per tile", () => {
  const W = 64, H = 64, a = Buffer.alloc(W * H * 3, 10), b = Buffer.from(a);
  assert.equal(tileDiff(a, b, W, H).worst, 0);
  for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) b[(y * W + x) * 3] = 40; // red +30 in one tile
  const d = tileDiff(a, b, W, H);
  assert.equal(d.worst, 10); assert.deepEqual(d.worstAt, [0, 0]);
});
await test("every shot in mograph/shots has valid meta", async () => {
  for (const id of listShots()) {
    const { meta } = await loadMeta(id);
    const [job, shot, ...rest] = id.split("_");
    assert.equal(meta.job, job); assert.equal(meta.shot, shot); assert.equal(meta.name, rest.join("_"));
    assert.ok(["A", "B"].includes(meta.owner));
    assert.ok(meta.checkpoints.length >= 3 && meta.checkpoints.every((c) => c >= 0 && c < meta.seconds));
  }
});
console.log(`${n} mograph tests passed`);
