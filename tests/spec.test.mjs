// Unit tests for scripts/spec.mjs. Usage: node tests/spec.test.mjs
import assert from "node:assert/strict";
import { parseSize, resolveSpec, planScale, frameWarnings } from "../scripts/spec.mjs";

let n = 0;
const test = (name, fn) => { fn(); n++; console.log("ok -", name); };
const specs = { BFSTEST: { width: 5000, height: 4600, fps: 30, seconds: 10 }, NYSE: { width: 5900, height: 3480, fps: 60 } };

test("parseSize", () => {
  assert.deepEqual(parseSize("5000x4600"), { width: 5000, height: 4600 });
  assert.deepEqual(parseSize("3456 X 1920"), { width: 3456, height: 1920 });
  assert.throws(() => parseSize("5000"));
});
test("resolveSpec: file, flags override, default", () => {
  assert.deepEqual(resolveSpec("BFSTEST", { specs }), { width: 5000, height: 4600, fps: 30, seconds: 10, source: "jobs/specs.json" });
  const o = resolveSpec("NYSE", { size: "2950x1740", fps: "30", specs });
  assert.equal(o.width, 2950); assert.equal(o.fps, 30); assert.equal(o.source, "--size");
  assert.deepEqual(resolveSpec("OTHER", { specs }), { fps: 30, source: "default" });
});
test("planScale: half-size frame, exact scale, non-16:9", () => {
  assert.equal(planScale({ width: 2500, height: 2300 }, { width: 5000, height: 4600 }), 2);
  assert.equal(planScale({ width: 2950, height: 1740 }, { width: 5900, height: 3480 }), 2);
  assert.equal(planScale({ width: 1152, height: 640 }, { width: 3456, height: 1920 }), 3);
  assert.equal(planScale({ width: 1920, height: 1080 }, null), null);
});
test("planScale: aspect mismatch throws", () => {
  assert.throws(() => planScale({ width: 1920, height: 1080 }, { width: 5000, height: 4600 }), /doesn't scale/);
  assert.throws(() => planScale({ width: 2501, height: 2300 }, { width: 5000, height: 4600 }), /doesn't scale/);
});
test("frameWarnings: over the export_video limit", () => {
  assert.equal(frameWarnings({ width: 2500, height: 2300 }).length, 0);
  assert.equal(frameWarnings({ width: 5000, height: 4600 }).length, 1);
});
console.log(`${n} tests passed`);
