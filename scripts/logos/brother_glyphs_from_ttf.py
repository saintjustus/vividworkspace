import sys, os, json
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen
d, old_path, out = sys.argv[1], sys.argv[2], sys.argv[3]
W = ["Thin","Light","Book","Regular","Medium","Bold","ExtraBold","Black"]
res = {"_meta": {"units_per_em": 1000, "y_up": True,
   "source": "Real Brother 1816 TTF files (TipoType, Version 1.000) supplied by Ian 17 Dec 2026 (Drive Brother1816.zip, filed in 01_brand_identity/typography/Brother1816_font_files). Full character set in all 16 weights; replaces the v2 outlines traced from the brand-guide PDFs (backup: brother1816_glyphs_v2_traced_backup.json).",
   "missing": {}, "kern": "not included; layout uses advance widths only"}}
for w in W:
    for it in ("", "Italic"):
        f = TTFont(os.path.join(d, f"Brother-1816-{w}{'-Italic' if it else ''}.ttf"))
        upm = f["head"].unitsPerEm; s = 1000 / upm
        gs = f.getGlyphSet(); cmap = f.getBestCmap(); hmtx = f["hmtx"]
        key = (w + it).lower()
        res[key] = {}
        for cp, gn in sorted(cmap.items()):
            if cp < 32: continue
            sp = SVGPathPen(gs, ntos=lambda v: ("%.1f" % v).rstrip("0").rstrip("."))
            gs[gn].draw(TransformPen(sp, (s, 0, 0, s, 0, 0)))
            bp = BoundsPen(gs); gs[gn].draw(bp)
            b = [round(v * s) for v in bp.bounds] if bp.bounds else [0, 0, 0, 0]
            res[key][chr(cp)] = {"d": sp.getCommands(), "w": round(hmtx[gn][0] * s), "b": b, "src": "TTF"}
old = json.load(open(old_path, encoding="utf-8"))
# compare a few glyphs that existed in the traced set
cmp = []
for k in ("bold", "extrabold", "regular"):
    for ch in ("B", "1", "a", "H"):
        if ch in old.get(k, {}) and ch in res[k]:
            cmp.append(f"{k}/{ch}: width old {old[k][ch]['w']} new {res[k][ch]['w']}, bounds old {old[k][ch]['b']} new {res[k][ch]['b']}")
json.dump(res, open(out, "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
print("upm", upm, "weights", len(res) - 1, "chars per weight", len(res["bold"]), "size", os.path.getsize(out))
print("\n".join(cmp))
