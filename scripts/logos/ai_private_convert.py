"""Convert Illustrator .ai files saved WITHOUT PDF content to SVG + transparent PNG.

Such files show "This is an Adobe Illustrator File that was saved without PDF Content"
in any PDF reader. The real artwork is still inside, in the AIPrivateData streams,
compressed with Zstandard (header %AI24_ZStandard_Data). This script decompresses it
(Python 3.14+ stdlib `compression.zstd`) and translates the Illustrator drawing
operators (m l c v y, f F s S b B n, *u *U compound paths, Xa Xx k g fills, W clips)
into SVG. It handles flat vector logos; text objects, gradients, placed images and
effects are not supported and are reported as warnings.

Usage (render PC, pdf-venv for PyMuPDF):
  python ai_private_convert.py <out_dir> <file.ai> [<file.ai> ...]
Writes <out_dir>/SVG/<stem>.svg and <out_dir>/PNG/<stem>.png (1600 px on the long side).
"""
import re
import sys
from pathlib import Path

import pymupdf as fitz
from compression import zstd

PNG_LONG_SIDE = 1600
HEADER = b"%AI24_ZStandard_Data"
TOKEN = re.compile(rb"\((?:\\.|[^\\)])*\)|\[[^\]]*\]|%[^\r\n]*|[^\s\[\]()]+")


def private_data(path):
    doc = fitz.open(path)
    refs = {}
    for x in range(1, doc.xref_length()):
        for m in re.finditer(r"/AIPrivateData(\d+) (\d+) 0 R", doc.xref_object(x, compressed=True)):
            refs[int(m.group(1))] = int(m.group(2))
    if not refs:
        raise ValueError("no AIPrivateData streams")
    blob = b"".join(doc.xref_stream(refs[k]) for k in sorted(refs))
    if not blob.startswith(HEADER):
        raise ValueError("private data is not Zstandard-compressed (%r)" % blob[:24])
    return zstd.decompress(blob[len(HEADER):])


def cmyk_to_rgb(c, m, y, k):
    return ((1 - c) * (1 - k), (1 - m) * (1 - k), (1 - y) * (1 - k))


def hexcol(rgb):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v * 255))) for v in rgb)


def convert(path):
    data = private_data(path)
    a = data.find(b"%AI5_BeginLayer")
    b = data.rfind(b"%AI5_EndLayer")
    body = data[a:b if b > a else len(data)]
    warnings = []
    for op, what in ((b"\nTo", "text"), (b" Bb", "gradient"), (b" XI", "raster image"), (b" XG", "placed file")):
        if op in body:
            warnings.append(what)

    stack = []
    fill = (0, 0, 0)
    evenodd = False
    path = []          # current path d-commands
    cur = (0.0, 0.0)
    compound = None    # list of d strings inside *u ... *U
    compound_paint = None
    pts = []
    elements = []      # (kind, payload) kind: 'path' (d, fill, rule) / 'clip_start' d / 'clip_end'
    clip_pending = False
    clip_depth = []    # q-depths that opened a clip

    def num(i):
        return float(stack[i])

    def emit(op):
        nonlocal path, compound_paint
        d = " ".join(path)
        path = []
        if not d:
            return
        filled = op in ("f", "F", "b", "B")
        if compound is not None:
            compound.append(d)
            if filled:
                compound_paint = (fill, evenodd)
            return
        if filled:
            elements.append(("path", d, fill, evenodd))

    for raw in TOKEN.findall(body):
        if raw.startswith(b"%"):
            continue
        tok = raw.decode("latin-1")
        if raw[:1] in (b"(", b"[") or re.fullmatch(r"-?\d*\.?\d+(?:[eE]-?\d+)?", tok):
            stack.append(tok)
            continue
        op = tok
        try:
            if op == "m":
                cur = (num(-2), num(-1)); path.append("M %.3f %.3f" % cur); pts.append(cur)
            elif op in ("l", "L"):
                cur = (num(-2), num(-1)); path.append("L %.3f %.3f" % cur); pts.append(cur)
            elif op in ("c", "C"):
                v = [num(i) for i in range(-6, 0)]
                path.append("C %.3f %.3f %.3f %.3f %.3f %.3f" % tuple(v)); cur = (v[4], v[5]); pts += [(v[0], v[1]), (v[2], v[3]), cur]
            elif op in ("v", "V"):
                v = [num(i) for i in range(-4, 0)]
                path.append("C %.3f %.3f %.3f %.3f %.3f %.3f" % (cur[0], cur[1], *v)); cur = (v[2], v[3]); pts += [(v[0], v[1]), cur]
            elif op in ("y", "Y"):
                v = [num(i) for i in range(-4, 0)]
                path.append("C %.3f %.3f %.3f %.3f %.3f %.3f" % (v[0], v[1], v[2], v[3], v[2], v[3])); cur = (v[2], v[3]); pts += [(v[0], v[1]), cur]
            elif op in ("h", "H"):
                path.append("Z")
            elif op in ("f", "s", "b"):
                path.append("Z"); emit(op)
            elif op in ("F", "S", "B"):
                emit(op)
            elif op in ("n", "N"):
                if clip_pending:
                    elements.append(("clip_start", " ".join(path), evenodd))
                    clip_depth.append(len([e for e in elements if e[0] == "q"]))
                    clip_pending = False
                path = []
            elif op == "W":
                clip_pending = True
            elif op == "q":
                elements.append(("q",))
            elif op == "Q":
                elements.append(("Q",))
            elif op == "*u":
                compound = []; compound_paint = None
            elif op == "*U":
                if compound and compound_paint:
                    elements.append(("path", " ".join(compound), compound_paint[0], compound_paint[1]))
                compound = None
            elif op == "D":
                evenodd = num(-1) == 1
            elif op == "Xa":
                fill = (num(-3), num(-2), num(-1))
            elif op == "Xx":
                # c m y k [r g b] (name) tint type Xx ; type 1 = RGB
                typ = int(num(-1)); tint = num(-2)
                vals = [float(s) for s in stack[:-3] if not s.startswith("(")]
                base = tuple(vals[-3:]) if typ == 1 else cmyk_to_rgb(*vals[-4:])
                fill = tuple(c + (1 - c) * tint for c in base)
            elif op == "x":
                tint = num(-1)
                vals = [float(s) for s in stack[:-2] if not s.startswith("(")]
                fill = tuple(c + (1 - c) * tint for c in cmyk_to_rgb(*vals[-4:]))
            elif op == "k":
                fill = cmyk_to_rgb(*[num(i) for i in range(-4, 0)])
            elif op == "g":
                fill = (num(-1),) * 3
        except (IndexError, ValueError):
            pass
        stack = []

    paths = [e for e in elements if e[0] == "path"]
    if not paths:
        raise ValueError("no filled paths found")
    # bounds from the painted paths only (clip rectangles are often the whole artboard)
    nums = []
    for e in paths:
        nums += [float(v) for v in re.findall(r"-?\d+\.\d+", e[1])]
    xs, ys = nums[0::2], nums[1::2]
    x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
    w, h = x1 - x0, y1 - y0
    out = ['<svg xmlns="http://www.w3.org/2000/svg" width="%.3f" height="%.3f" viewBox="0 0 %.3f %.3f">' % (w, h, w, h),
           '<g transform="matrix(1 0 0 -1 %.3f %.3f)">' % (-x0, y1)]
    open_groups = []
    clip_id = 0
    q_open = 0
    for e in elements:
        if e[0] == "q":
            q_open += 1
            open_groups.append(None)
        elif e[0] == "Q":
            q_open -= 1
            if open_groups:
                g = open_groups.pop()
                if g:
                    out.append("</g>")
        elif e[0] == "clip_start":
            clip_id += 1
            out.append('<clipPath id="c%d"><path d="%s" clip-rule="%s"/></clipPath>' % (clip_id, e[1], "evenodd" if e[2] else "nonzero"))
            out.append('<g clip-path="url(#c%d)">' % clip_id)
            if open_groups:
                open_groups[-1] = True
            else:
                open_groups.append(True)
        elif e[0] == "path":
            out.append('<path d="%s" fill="%s" fill-rule="%s"/>' % (e[1], hexcol(e[2]), "evenodd" if e[3] else "nonzero"))
    out += ["</g>"] * sum(1 for g in open_groups if g)
    out += ["</g>", "</svg>"]
    return "\n".join(out), len(paths), warnings


def main():
    out_dir = Path(sys.argv[1])
    (out_dir / "SVG").mkdir(parents=True, exist_ok=True)
    (out_dir / "PNG").mkdir(parents=True, exist_ok=True)
    for f in sys.argv[2:]:
        p = Path(f)
        try:
            svg, n, warn = convert(str(p))
        except Exception as exc:  # report and continue
            print("FAIL %s: %s" % (p.name, exc))
            continue
        svg_path = out_dir / "SVG" / (p.stem + ".svg")
        svg_path.write_text(svg, encoding="utf-8")
        doc = fitz.open(str(svg_path))
        page = doc[0]
        scale = PNG_LONG_SIDE / max(page.rect.width, page.rect.height)
        pix = page.get_pixmap(matrix=fitz.Matrix(scale, scale), alpha=True)
        pix.save(str(out_dir / "PNG" / (p.stem + ".png")))
        print("OK   %s: %d paths, %dx%d px%s" % (p.name, n, pix.width, pix.height, ("  WARN: " + ", ".join(warn)) if warn else ""))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
