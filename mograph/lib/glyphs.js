// Type as outlines for code-built shots: the BFS Brother 1816 lockup runs and glyph library (client assets,
// staged like any other asset, never in git), turned into masks and particle target cells in the browser.
// Deterministic: Chrome's 2D rasteriser gives the same pixels for the same path on the same machine.

/** Parses the defs of a lockup glyph-run file ({ defs: "<g id=..><path d=../></g>..", L1: [[id, x, y]..] }). */
export function lockupGlyphs(json) {
  const defs = {};
  for (const m of json.defs.matchAll(/<g id="([^"]+)">([\s\S]*?)<\/g>/g)) {
    const ds = [...m[2].matchAll(/\sd="([^"]+)"/g)].map((x) => x[1]);
    defs[m[1]] = ds.join(" ");
  }
  const line = (key) => (json[key] || []).map(([id, x, y]) => ({ id, d: defs[id] || "", x, y })).filter((g) => g.d.trim());
  return { defs, line };
}

/** Bounding box of an SVG path's coordinates (control points included, so slightly generous). */
export function pathBounds(d) {
  const nums = (d.match(/-?\d*\.?\d+(?:e-?\d+)?/gi) || []).map(Number);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i + 1 < nums.length; i += 2) {
    const x = nums[i], y = nums[i + 1];
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }
  return { x0, y0, x1, y1 };
}

/** Union bounds of placed glyphs [{ d, matrix: [a, b, c, d, e, f] }] (affine 2D, canvas convention). */
export function shapesBounds(shapes) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const s of shapes) {
    const b = pathBounds(s.d), [a, bb, c, dd, e, f] = s.matrix;
    for (const [x, y] of [[b.x0, b.y0], [b.x1, b.y0], [b.x0, b.y1], [b.x1, b.y1]]) {
      const X = a * x + c * y + e, Y = bb * x + dd * y + f;
      if (X < x0) x0 = X; if (X > x1) x1 = X; if (Y < y0) y0 = Y; if (Y > y1) y1 = Y;
    }
  }
  return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
}

/** Fills shapes into a new canvas. region = { x0, y0, w, h } in shape space; ppu = canvas px per unit. */
export function rasterize(shapes, region, { ppu = 1, fill = "#fff" } = {}) {
  const cw = Math.ceil(region.w * ppu), ch = Math.ceil(region.h * ppu);
  const canvas = document.createElement("canvas");
  canvas.width = cw; canvas.height = ch;
  const g = canvas.getContext("2d", { willReadFrequently: true });
  g.clearRect(0, 0, cw, ch);
  for (const s of shapes) {
    const [a, b, c, d, e, f] = s.matrix;
    g.setTransform(ppu, 0, 0, ppu, -region.x0 * ppu, -region.y0 * ppu);
    g.transform(a, b, c, d, e, f);
    g.fillStyle = s.fill || fill;
    g.fill(new Path2D(s.d), "nonzero");
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return canvas;
}

/**
 * Grid cells of `pitch` units that a mask covers. Returns [{ x, y, cov, i, j }] with x, y the cell centre in
 * shape space and cov the covered fraction (alpha-weighted). Rasterize groups (e.g. lines of type) separately
 * over the same region to keep them apart; the grid is anchored to the region, so groups share one grid.
 */
export function maskCells(canvas, region, { pitch, ppu = 1, minCov = 0.06 } = {}) {
  const g = canvas.getContext("2d", { willReadFrequently: true });
  const { width: cw, height: ch } = canvas;
  const px = g.getImageData(0, 0, cw, ch).data;
  const cells = [];
  const nx = Math.ceil(region.w / pitch), ny = Math.ceil(region.h / pitch);
  const ox = region.x0 + (region.w - nx * pitch) / 2, oy = region.y0 + (region.h - ny * pitch) / 2;
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      const X0 = Math.floor((ox + i * pitch - region.x0) * ppu), Y0 = Math.floor((oy + j * pitch - region.y0) * ppu);
      const X1 = Math.min(cw, Math.ceil(X0 + pitch * ppu)), Y1 = Math.min(ch, Math.ceil(Y0 + pitch * ppu));
      let sum = 0, n = 0;
      for (let y = Math.max(0, Y0); y < Y1; y++) {
        for (let x = Math.max(0, X0); x < X1; x++) {
          sum += px[(y * cw + x) * 4 + 3]; n++;
        }
      }
      const cov = n ? sum / (255 * n) : 0;
      if (cov >= minCov) cells.push({ x: ox + (i + 0.5) * pitch, y: oy + (j + 0.5) * pitch, cov, i, j });
    }
  }
  return cells;
}
