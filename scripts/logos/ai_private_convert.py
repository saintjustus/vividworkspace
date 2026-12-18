"""Convert Illustrator .ai files saved WITHOUT PDF content to SVG + transparent PNG.

Such files show "This is an Adobe Illustrator File that was saved without PDF Content"
in any PDF reader. The real artwork is still inside, in the AIPrivateData streams,
compressed with Zstandard (%AI24_ZStandard_Data) or zlib (%AI12_CompressedData). This
script decompresses it and translates the Illustrator drawing operators into SVG: fills,
strokes, compound paths, clips, group opacity and layers. Text objects, gradients,
patterns, placed images and blend modes are not supported; they are reported as warnings.
The result is always cropped to the artwork.

scripts/ai2svg.py uses this automatically, so run that for normal work. On its own:
  python ai_private_convert.py <out_dir> <file.ai> [<file.ai> ...]
Writes <out_dir>/SVG/<stem>.svg and <out_dir>/PNG/<stem>.png (1600 px on the long side).
"""
import re
import sys
import zlib
from pathlib import Path
from xml.sax.saxutils import quoteattr

import pymupdf

PNG_LONG_SIDE = 1600
TOKEN = re.compile(rb"\((?:\\.|[^\\)])*\)|\[[^\]]*\]|%[^\r\n]*|[^\s\[\]()]+")
NUMBER = re.compile(r"-?\d*\.?\d+(?:[eE][-+]?\d+)?|-?\d+\.")
# ops that end a path: (closes it, fills it, strokes it)
PAINT = {"f": (1, 1, 0), "F": (0, 1, 0), "s": (1, 0, 1), "S": (0, 0, 1), "b": (1, 1, 1), "B": (0, 1, 1)}
UNSUPPORTED = {"/AI11Text": "live text", "Bb": "gradient", "Bg": "gradient", "XI": "raster image", "p": "pattern fill",
               "P": "pattern stroke", "X!": "gradient mesh", "/Mesh": "gradient mesh", "/SymbolInstance": "symbol"}


def zstd_decompress(data):
    try:
        from compression import zstd  # Python 3.14+
    except ModuleNotFoundError:
        try:
            from backports import zstd
        except ModuleNotFoundError:
            raise ValueError("needs a Zstandard library: pip install backports.zstd") from None
    return zstd.decompress(data)


def private_data(path):
    doc = pymupdf.open(path, filetype="pdf")
    refs = {}
    for x in range(1, doc.xref_length()):
        for m in re.finditer(r"/AIPrivateData(\d+) (\d+) 0 R", doc.xref_object(x, compressed=True)):
            refs[int(m.group(1))] = int(m.group(2))
    if not refs:
        raise ValueError("no AIPrivateData streams")
    blob = b"".join(doc.xref_stream(refs[k]) for k in sorted(refs))
    for header, unpack in ((b"%AI24_ZStandard_Data", zstd_decompress),
                           (b"%AI12_CompressedData", lambda d: zlib.decompressobj().decompress(d))):
        at = blob.find(header, 0, 1 << 20)
        if at >= 0:
            return unpack(blob[at + len(header):])
    if b"%AI5_BeginLayer" in blob:
        return blob
    raise ValueError("private data in an unknown format (%r)" % blob[:24])


def rgb_hex(rgb):
    return "#%02x%02x%02x" % tuple(max(0, min(255, round(v * 255))) for v in rgb)


def cmyk_to_rgb(*cmyk):
    """Through MuPDF's colour profile, so colours match every other .ai we convert."""
    mu = pymupdf.mupdf
    return tuple(mu.fz_convert_color(mu.fz_device_cmyk(), list(cmyk), mu.fz_device_rgb(), mu.FzColorspace(),
                                     mu.FzColorParams())[:3])


def tinted(rgb, tint):
    return tuple(c + (1 - c) * tint for c in rgb)


def n(v):
    return f"{v:.4f}".rstrip("0").rstrip(".") or "0"


class Path_:
    """One path under construction: SVG commands plus the true bounds of its curves."""

    def __init__(self):
        self.d, self.box, self.cur = [], None, (0.0, 0.0)

    def grow(self, *pts):
        for x, y in pts:
            b = self.box
            self.box = (x, y, x, y) if b is None else (min(b[0], x), min(b[1], y), max(b[2], x), max(b[3], y))

    def move(self, x, y):
        self.d.append(f"M{n(x)} {n(y)}")
        self.cur = (x, y)
        self.grow(self.cur)

    def line(self, x, y):
        self.d.append(f"L{n(x)} {n(y)}")
        self.cur = (x, y)
        self.grow(self.cur)

    def curve(self, *v):
        p = [self.cur, v[0:2], v[2:4], v[4:6]]
        self.d.append("C" + " ".join(map(n, v)))
        self.cur = p[3]
        self.grow(p[3])
        for k in (0, 1):  # extremes of the cubic on each axis
            a, b, c, d = (q[k] for q in p)
            A, B, C = -a + 3 * b - 3 * c + d, 2 * (a - 2 * b + c), b - a
            if abs(A) < 1e-9:
                roots = [-C / B] if abs(B) > 1e-9 else []
            else:
                disc = B * B - 4 * A * C
                roots = [(-B + s * disc ** 0.5) / (2 * A) for s in (1, -1)] if disc >= 0 else []
            for t in roots:
                if 0 < t < 1:
                    u = 1 - t
                    self.grow(tuple(u ** 3 * p[0][j] + 3 * u * u * t * p[1][j] + 3 * u * t * t * p[2][j] + t ** 3 * p[3][j]
                                    for j in (0, 1)))


def meet(a, b):
    if a is None or b is None:
        return a or b
    return (max(a[0], b[0]), max(a[1], b[1]), min(a[2], b[2]), min(a[3], b[3]))


def convert(path, all_layers=False):
    """Returns (svg, number of painted paths, warnings, hidden layer names, (width, height), layer count)."""
    data = private_data(path)
    cmyk_doc = re.search(rb"%AI9_ColorModel: 2", data) is not None
    a, b = data.find(b"%AI5_BeginLayer"), data.rfind(b"%AI5_EndLayer")
    if a < 0:
        raise ValueError("no layers in the private data")
    body = data[a:b if b > a else len(data)]
    # artwork repeated for older Illustrator versions would be drawn twice; raster data isn't drawing operators
    body = re.sub(rb"%AI17_Alternate_Content.*?(?=%AI17_End_Versioned_Content)", b"", body, flags=re.S)
    warnings = set()
    if re.search(rb"%AI5_BeginRaster", body):
        warnings.add("raster image")
    body = re.sub(rb"%AI5_BeginRaster.*?%AI5_EndRaster", b"", body, flags=re.S)

    out, defs, bounds, painted, hidden, names = [], [], None, 0, [], set()
    gs = {"fill": (0, 0, 0), "stroke": (0, 0, 0), "w": 1.0, "J": 0, "j": 0, "M": 10.0, "dash": [], "evenodd": False,
          "opacity": 1.0, "blend": 0, "off": False}
    stack, cur, compound, clip_next = [], Path_(), None, False
    scopes = []  # open u / q / layer: {"tags": how many <g> to close, "off": hidden, "clip": clip bounds}

    def off():
        return gs["off"] or any(s["off"] for s in scopes)

    def clip_box():
        box = None
        for s in scopes:
            box = meet(box, s["clip"])
        return box

    def close(kind):
        while scopes:
            s = scopes.pop()
            out.extend(["</g>"] * s["tags"])
            if s["kind"] == kind:
                return s

    def paint(shape, fills, strokes):
        nonlocal bounds, painted
        if not shape.d or off() or not (fills or strokes):
            return
        attrs = [f'fill="{rgb_hex(gs["fill"])}"' if fills else 'fill="none"']
        if fills and gs["evenodd"]:
            attrs.append('fill-rule="evenodd"')
        pad = 0
        if strokes:
            attrs.append(f'stroke="{rgb_hex(gs["stroke"])}" stroke-width="{n(gs["w"])}"')
            pad = gs["w"] / 2
            if gs["J"]:
                attrs.append(f'stroke-linecap="{("butt", "round", "square")[gs["J"]]}"')
            attrs.append(f'stroke-linejoin="{("miter", "round", "bevel")[gs["j"]]}" stroke-miterlimit="{n(gs["M"])}"')
            if any(gs["dash"]):
                attrs.append(f'stroke-dasharray="{" ".join(map(n, gs["dash"]))}"')
        if gs["opacity"] < 1:
            attrs.append(f'opacity="{n(gs["opacity"])}"')
        if gs["blend"]:
            warnings.add("blend mode")
        x0, y0, x1, y1 = shape.box
        box = meet((x0 - pad, y0 - pad, x1 + pad, y1 + pad), clip_box())
        if box[0] > box[2] or box[1] > box[3]:
            return  # clipped away completely
        bounds = box if bounds is None else (min(bounds[0], box[0]), min(bounds[1], box[1]),
                                             max(bounds[2], box[2]), max(bounds[3], box[3]))
        painted += 1
        out.append(f'<path d="{"".join(shape.d)}" {" ".join(attrs)}/>')

    def colour(op, v):
        """RGB from Illustrator's colour operators (the lower-case twin of each sets the fill)."""
        nums = [float(s) for s in v if not s.startswith("(")]
        if op == "g":
            return cmyk_to_rgb(0, 0, 0, 1 - nums[-1]) if cmyk_doc else (nums[-1],) * 3
        if op == "k":
            return cmyk_to_rgb(*nums[-4:])
        if op == "Xa":
            return tuple(nums[-3:])
        if op == "x":  # c m y k (name) tint
            return tinted(cmyk_to_rgb(*nums[-5:-1]), nums[-1])
        # Xk / Xx: c m y k [r g b] (name) tint type
        base = nums[:-2]
        return tinted(tuple(base[-3:]) if int(nums[-1]) == 1 and len(base) >= 7 else cmyk_to_rgb(*base[:4]), nums[-2])

    fill_ops = {"g": "g", "k": "k", "x": "x", "Xa": "Xa", "Xx": "Xx", "Xk": "Xk"}
    stroke_ops = {"G": "g", "K": "k", "X": "x", "XA": "Xa", "XX": "Xx", "XK": "Xk"}

    for raw in TOKEN.findall(body):
        if raw.startswith(b"%"):
            if raw.startswith(b"%AI5_BeginPlace") and not off():
                warnings.add("placed file")
            continue
        op = raw.decode("latin-1")
        if raw[:1] in (b"(", b"[") or NUMBER.fullmatch(op):
            stack.append(op)
            continue
        v, stack = stack, []
        try:
            if op in "mLlCcVvYy" and len(op) == 1:
                p = [float(s) for s in v]
                if op == "m":
                    cur.move(*p[-2:])
                elif op in "Ll":
                    cur.line(*p[-2:])
                elif op in "Cc":
                    cur.curve(*p[-6:])
                elif op in "Vv":
                    cur.curve(*cur.cur, *p[-4:])
                else:
                    cur.curve(*p[-4:], *p[-2:])
            elif op in ("h", "H"):
                cur.d.append("Z")
            elif op in PAINT:
                closes, fills, strokes = PAINT[op]
                if closes and cur.d:
                    cur.d.append("Z")
                if compound is None:
                    paint(cur, fills, strokes)
                else:
                    compound["shape"].d += cur.d
                    if cur.box:
                        compound["shape"].grow(cur.box[:2], cur.box[2:])
                    compound["paint"] = (fills, strokes)
                cur = Path_()
            elif op in ("n", "N"):
                if clip_next and cur.d:
                    defs.append(f'<clipPath id="clip_{len(defs) + 1}"><path d="{"".join(cur.d)}"'
                                f'{" clip-rule=" + chr(34) + "evenodd" + chr(34) if gs["evenodd"] else ""}/></clipPath>')
                    out.append(f'<g clip-path="url(#clip_{len(defs)})">')
                    if not scopes:
                        scopes.append({"kind": "q", "tags": 0, "off": False, "clip": None})
                    scopes[-1]["tags"] += 1
                    scopes[-1]["clip"] = meet(scopes[-1]["clip"], cur.box)
                elif compound is not None:
                    compound["shape"].d += cur.d
                    if cur.box:
                        compound["shape"].grow(cur.box[:2], cur.box[2:])
                clip_next, cur = False, Path_()
            elif op == "*":  # "(N) *": the path was a guide
                cur = Path_()
            elif op == "W":
                clip_next = True
            elif op in ("u", "q"):
                s = {"kind": op, "tags": 0, "off": gs["off"], "clip": None}
                if op == "u" and gs["opacity"] < 1 and not off():
                    out.append(f'<g opacity="{n(gs["opacity"])}">')
                    s["tags"] = 1
                if op == "u" and gs["blend"] and not off():
                    warnings.add("blend mode")
                gs["opacity"], gs["blend"], gs["off"] = 1.0, 0, False
                scopes.append(s)
            elif op in ("U", "Q"):
                close(op.lower())
                gs["opacity"], gs["blend"], gs["off"] = 1.0, 0, False
            elif op == "*u":
                compound = {"shape": Path_(), "paint": None}
            elif op == "*U":
                if compound and compound["paint"]:
                    paint(compound["shape"], *compound["paint"])
                compound = None
            elif op == "Lb":
                scopes.append({"kind": "layer", "tags": 0, "off": v[0] == "0" and not all_layers, "clip": None,
                               "hidden": v[0] == "0"})
            elif op == "Ln":
                name = re.sub(r"\\(.)", r"\1", v[-1][1:-1])
                if scopes[-1].get("hidden"):
                    hidden.append(name)
                base = re.sub(r"[^\w.-]+", "_", name).strip("_") or "Layer"
                uid, i = base, 2
                while uid in names:
                    uid, i = f"{base}_{i}", i + 1
                names.add(uid)
                out.append(f'<g inkscape:groupmode="layer" inkscape:label={quoteattr(name)} id="{uid}">')
                scopes[-1]["tags"] += 1
            elif op == "LB":
                close("layer")
            elif op == "XR":
                gs["evenodd"] = float(v[-1]) == 1
            elif op == "Xw":
                gs["off"] = float(v[-1]) == 1
            elif op == "Xy":  # blend opacity isolated knockout shape
                gs["blend"], gs["opacity"] = int(float(v[0])), float(v[1])
            elif op in ("w", "M"):
                gs[op] = float(v[-1])
            elif op in ("J", "j"):
                gs[op] = int(float(v[-1]))
            elif op == "d":
                gs["dash"] = [float(s) for s in v[0][1:-1].split()]
            elif op in fill_ops:
                gs["fill"] = colour(fill_ops[op], v)
            elif op in stroke_ops:
                gs["stroke"] = colour(stroke_ops[op], v)
            elif op in UNSUPPORTED and not off():
                warnings.add(UNSUPPORTED[op])
        except (IndexError, ValueError) as e:
            warnings.add(f"unreadable operator {op!r} ({e})")
    while scopes:
        out.extend(["</g>"] * scopes.pop()["tags"])
    if not painted:
        raise ValueError("no painted paths found" + (f" (not supported: {', '.join(sorted(warnings))})" if warnings else ""))
    x0, y0, x1, y1 = bounds
    w, h = max(x1 - x0, 0.01), max(y1 - y0, 0.01)
    body = re.sub(r'<g inkscape:groupmode="layer"[^>]*>\s*</g>\n?', "", "\n".join(out))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape" '
           f'width="{n(w)}" height="{n(h)}" viewBox="0 0 {n(w)} {n(h)}">\n'
           + (f"<defs>{''.join(defs)}</defs>\n" if defs else "")
           + f'<g transform="matrix(1 0 0 -1 {n(-x0)} {n(y1)})">\n{body}\n</g>\n</svg>\n')
    return svg, painted, sorted(warnings), hidden, (w, h), body.count('inkscape:groupmode="layer"')


def write_png(svg_path, png_path):
    page = pymupdf.open(str(svg_path))[0]
    scale = PNG_LONG_SIDE / max(page.rect.width, page.rect.height)
    page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=True).save(str(png_path))


def main():
    out_dir = Path(sys.argv[1])
    (out_dir / "SVG").mkdir(parents=True, exist_ok=True)
    (out_dir / "PNG").mkdir(parents=True, exist_ok=True)
    for f in sys.argv[2:]:
        p = Path(f)
        try:
            svg, count, warn, hidden, (w, h), _ = convert(str(p))
        except Exception as exc:  # report and continue
            print("FAIL %s: %s" % (p.name, exc))
            continue
        svg_path = out_dir / "SVG" / (p.stem + ".svg")
        svg_path.write_text(svg, encoding="utf-8")
        write_png(svg_path, out_dir / "PNG" / (p.stem + ".png"))
        print("OK   %s: %d paths, %.0fx%.0f%s%s" % (p.name, count, w, h, "  NOT DRAWN: " + ", ".join(warn) if warn else "",
                                                  "  hidden layers: " + ", ".join(hidden) if hidden else ""))


if __name__ == "__main__":
    sys.stdout.reconfigure(encoding="utf-8")
    main()
