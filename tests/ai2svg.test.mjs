// scripts/ai2svg.py on small hand-made .ai files (PDF inside, like Illustrator's). Skips if PyMuPDF isn't installed.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { deflateSync } from "node:zlib";

const tool = fileURLToPath(new URL("../scripts/ai2svg.py", import.meta.url));
const py = process.env.PYTHON || "python";
const run = (...args) => spawnSync(py, ["-I", tool, ...args], { encoding: "utf8" });
const probe = run("--help");
if (probe.status !== 0) {
  console.log(`ai2svg: SKIPPED (${(probe.stderr || String(probe.error)).trim().split("\n").pop()})`);
  process.exit(0);
}

const stream = (s, dict = "") => `<<${dict}/Length ${s.length}>>stream\n${s}\nendstream`;
function pdf(objs) {
  let out = "%PDF-1.6\n";
  const at = objs.map((o, i) => { const pos = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return pos; });
  const xref = out.length;
  return out + `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` +
    at.map((p) => `${String(p).padStart(10, "0")} 00000 n \n`).join("") +
    `trailer\n<</Size ${objs.length + 1}/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
}
const page = (res, contents) => `<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 100]/Contents ${contents} 0 R/Resources<<${res}>> >>`;
const fn = "<</FunctionType 2/Domain[0 1]/C0[1 0 0]/C1[0 0 1]/N 1>>";
const shade = (type, coords) => `<</ShadingType ${type}/ColorSpace/DeviceRGB/Coords[${coords}]/Extend[true true]/Function ${fn}>>`;

const dir = mkdtempSync(join(tmpdir(), "ai2svg-"));
const save = (name, text) => writeFileSync(join(dir, name), text, "latin1");
const svg = (name) => readFileSync(join(dir, "svg", name), "utf8");
try {
  // gradients: one linear, one radial, one far off the artboard
  save("grad.ai", pdf(["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    page(`/Shading<</L ${shade(2, "0 0 100 0")}/R ${shade(3, "150 50 0 150 50 50")}>>`, 4),
    stream("q 9000 0 9 9 re W n /L sh Q q 0 0 100 100 re W n /L sh Q q 110 10 80 80 re W n /R sh Q")]));
  // two artboards, one hidden layer (OCG 7)
  const props = "/Properties<</V 6 0 R/H 7 0 R>>";
  save("layers.ai", pdf(["<</Type/Catalog/Pages 2 0 R/OCProperties<</OCGs[6 0 R 7 0 R]/D<</ON[6 0 R]/OFF[7 0 R]/Order[6 0 R 7 0 R]>> >> >>",
    "<</Type/Pages/Kids[3 0 R 5 0 R]/Count 2>>", page(props, 4),
    stream("/OC /V BDC 1 0 0 rg 100 40 50 20 re f EMC /OC /H BDC 0 0 1 rg 200 40 50 20 re f EMC"), page(props, 4),
    "<</Type/OCG/Name(Logo & Mark)>>", "<</Type/OCG/Name(Secret)>>"]));
  // saved without PDF content: one file with Illustrator's private data, one without any
  const noPdf = (priv) => pdf(["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    page("/Font<</F 5 0 R>>", 4).replace(/>>$/, "/PieceInfo<</Illustrator<</Private 6 0 R>> >> >>"),
    stream("BT /F 9 Tf 9 80 Td (This is an Adobe Illustrator File that was) Tj 0 -12 Td (saved without PDF Content.) Tj ET"),
    "<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>", priv ? "<</AIPrivateData1 7 0 R>>" : "<<>>",
    ...(priv ? [stream("%AI12_CompressedData" + deflateSync(Buffer.from(priv)).toString("latin1"))] : [])]);
  save("broken.ai", noPdf(""));
  save("native.ai", noPdf(["%AI5_BeginLayer", "1 1 1 1 0 0 1 0 79 128 255 0 50 0 Lb", "(Main art) Ln",
    "-500 0 m", "500 0 L", "(N) *", // a guide, must not join the next shape
    "0 0 0 0 1 0 0 Xa", "10 10 m", "110 10 L", "110 60 L", "10 60 L", "f",
    "0 0 0 0 0 1 0 XA", "4 w", "10 100 m", "110 100 L", "S",
    "1 Xw", "0 0 0 0 0.2 0.2 0.2 Xa", "0 0 m", "900 0 L", "900 900 L", "f", "0 Xw", // a hidden object
    "/AI11Text :", "LB", "%AI5_EndLayer--",
    "%AI5_BeginLayer", "0 1 1 1 0 0 1 0 79 128 255 0 50 0 Lb", "(Off) Ln", "0 0 m", "5 5 L", "5 0 L", "f", "LB",
    "%AI5_EndLayer--"].join("\r")));
  save("logo.eps", `%!PS-Adobe-3.0 EPSF-3.0
%%BoundingBox: 0 0 200 100
<</ShadingType 2/ColorSpace/DeviceRGB/Coords[20 0 120 0]/Extend[true true]/Function<</FunctionType 2/Domain[0 1]/C0[1 0 0]/C1[0 0 1]/N 1>> >>
gsave 20 20 100 50 rectclip shfill grestore showpage
%%EOF
`);
  save("._grad.ai", "mac metadata");

  let r = run(dir);
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, /FAIL .*broken\.ai: no AIPrivateData/);
  assert.ok(!existsSync(join(dir, "svg", "broken.svg")), "the Illustrator notice must never be written as artwork");

  const p = svg("native.svg");
  assert.match(r.stdout, /NOT DRAWN, missing from the SVG: live text/);
  assert.match(r.stdout, /hidden layers left out.*Off/);
  assert.match(p, /id="Main_art"/);
  assert.match(p, /d="M10 10L110 10L110 60L10 60Z" fill="#ff0000"/);
  assert.match(p, /d="M10 100L110 100" fill="none" stroke="#00ff00" stroke-width="4"/);
  assert.equal((p.match(/<path/g) || []).length, 2, "guides, hidden objects and hidden layers are not drawn");
  assert.match(p, /viewBox="0 0 104 92"/); // stroke width counts towards the bounds

  if (/logo\.eps: PostScript\/EPS file: needs Ghostscript/.test(r.stdout)) console.log("ai2svg: EPS part SKIPPED (no Ghostscript)");
  else {
    const e = svg("logo.svg");
    assert.match(e, /<linearGradient/);
    const [, ew, eh] = (run(join(dir, "logo.eps"), "--crop"), svg("logo.svg")).match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
    assert.ok(Math.abs(ew - 100) < 2 && Math.abs(eh - 50) < 2, `artwork made only of a gradient survives the crop, got ${ew}x${eh}`);
  }

  const g = svg("grad.svg");
  assert.ok(!g.includes("<image"), "gradients must not be bitmaps");
  assert.match(g, /<linearGradient[^>]*x1="0" y1="0" x2="100" y2="0"/);
  assert.match(g, /<radialGradient[^>]*cx="150" cy="50" r="50"/);
  assert.match(g, /stop-color="#ff0000".*stop-color="#0000ff"/);

  assert.match(r.stdout, /hidden layers left out.*Secret/);
  const a = svg("layers_AB1.svg");
  assert.ok(existsSync(join(dir, "svg", "layers_AB2.svg")), "every artboard is written");
  assert.match(a, /id="Logo_Mark"/);
  assert.ok(!a.includes("Secret") && !a.includes("#0000ff"), "a hidden layer leaves nothing behind");

  r = run(join(dir, "layers.ai"), "--all-layers", "--crop", "--png");
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const b = svg("layers_AB1.svg");
  assert.match(b, /id="Secret"/);
  assert.ok(b.includes("#0000ff"), "--all-layers draws hidden layers");
  const [, w, h] = b.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/).map(Number);
  assert.ok(Math.abs(w - 150) < 2 && Math.abs(h - 20) < 2, `cropped to the artwork, got ${w}x${h}`);
  assert.ok(existsSync(join(dir, "svg", "layers_AB1.png")));
  console.log("ai2svg: all tests passed");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
