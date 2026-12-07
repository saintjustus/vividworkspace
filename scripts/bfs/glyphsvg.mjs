#!/usr/bin/env node
// Brother 1816 text -> SVG outlines, for building BFS type in Figma without the font installed
// (clients/BFS/BRAND.md §2). Reads brother1816_glyphs.json from the BFS Drive library.
//
//   node scripts/bfs/glyphsvg.mjs --glyphs <brother1816_glyphs.json> --weight bold --size 120 \
//        [--tracking -11] [--fill #EFEFEF] [--name Title_L2] --text "ONE WAY TO BUILD." [--out file.svg]
//
// --size is the em size in px. Tracking is in 1/1000 em (the brand guide's units). The SVG's top edge
// is the cap height (720 units), so y = 0 is the top of the capitals and the baseline sits at
// 0.72 x size. One <path> per line, named by --name (Figma keeps it as the layer name).
// Missing glyphs are a hard error. Coverage (glyph JSON v2, 6 Dec 2026): Bold lacks Q V Z and digits other
// than 1 6 8; Regular lacks J K Q X Z; Medium lacks C J K P Q X Z and digits 3 4 5 7 9; no + % : ! ? ( ).
import { readFileSync, writeFileSync } from 'node:fs';

const args = Object.fromEntries(
  process.argv.slice(2).reduce((acc, a, i, all) => (a.startsWith('--') ? [...acc, [a.slice(2), all[i + 1]]] : acc), []),
);
for (const k of ['glyphs', 'weight', 'size', 'text']) if (!args[k]) throw new Error(`missing --${k}`);

const font = JSON.parse(readFileSync(args.glyphs, 'utf8'));
const face = font[args.weight];
if (!face) throw new Error(`no weight "${args.weight}" (have ${Object.keys(font).filter((k) => k !== '_meta').join(', ')})`);

const size = Number(args.size);
const s = size / 1000;
const tracking = Number(args.tracking ?? 0);
const CAP = 720;
const missing = [...new Set([...args.text].filter((ch) => !face[ch]))];
if (missing.length) throw new Error(`${args.weight} has no glyph for: ${missing.map((c) => JSON.stringify(c)).join(' ')}`);

// Absolute M/L/H/V/C/Z only (checked on the whole file).
function place(d, dx) {
  const out = [];
  const re = /([MLHVCZ])([^MLHVCZ]*)/g;
  let m;
  while ((m = re.exec(d))) {
    const [cmd, rest] = [m[1], m[2].trim()];
    const n = rest ? rest.split(/[\s,]+/).map(Number) : [];
    const X = (v) => +(dx + v * s).toFixed(2);
    const Y = (v) => +((CAP - v) * s).toFixed(2);
    if (cmd === 'Z') out.push('Z');
    else if (cmd === 'H') out.push('H' + n.map(X).join(' '));
    else if (cmd === 'V') out.push('V' + n.map(Y).join(' '));
    else {
      const pts = [];
      for (let i = 0; i < n.length; i += 2) pts.push(`${X(n[i])} ${Y(n[i + 1])}`);
      out.push(cmd + pts.join(' '));
    }
  }
  return out.join('');
}

let pen = 0;
let d = '';
for (const ch of args.text) {
  const g = face[ch];
  if (g.d) d += place(g.d, pen);
  pen += (g.w + tracking) * s;
}
pen -= tracking * s;
const width = Math.ceil(pen);
const height = Math.ceil(size * 0.95); // cap height + descender room
const fill = args.fill ?? '#FFFFFF';
const name = args.name ?? 'Text';
const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}"><path id="${name}" d="${d}" fill="${fill}"/></svg>\n`;
if (args.out) writeFileSync(args.out, svg);
else process.stdout.write(svg);
process.stderr.write(JSON.stringify({ name, width, height, capHeight: +(CAP * s).toFixed(1), chars: args.text.length }) + '\n');
