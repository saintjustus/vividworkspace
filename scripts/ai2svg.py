"""Convert Illustrator files (.ai, .eps, also .pdf) to layered SVG vectors.

  python -I scripts/ai2svg.py <file | folder> [more ...] [--out DIR] [--crop] [--all-layers] [--png]

  --out DIR      where the SVGs go (default: an "svg" folder next to each source file)
  --crop         trim each artboard to its visible artwork (logos); default keeps the artboard size
  --all-layers   include layers that are hidden in Illustrator (default: left out, and listed)
  --png          also write a 1600 px transparent PNG, drawn from the source itself, to compare against

One SVG per artboard (<name>.svg, or <name>_AB1.svg, _AB2 ... when there are several). Illustrator layers
become named groups, text becomes outlines, linear and radial gradients stay real gradients. Anything that
can't stay a vector (placed photos, baked effects, mesh gradients) is kept as a bitmap and reported as WARN.
Exits 1 if any file fails. How-to and setup: scripts/README.md.

Needs PyMuPDF. EPS and old PostScript .ai files also need Ghostscript ($GHOSTSCRIPT, PATH, or unpacked in
MotionPipeline/tools); .ai files saved without PDF content need a Zstandard library (backports.zstd).
"""
import argparse, ctypes, glob, os, re, shutil, site, subprocess, sys, tempfile
from xml.sax.saxutils import unescape

try:
    import pymupdf
except ModuleNotFoundError:  # python -I hides the per-user site-packages
    sys.path.append(site.getusersitepackages())
    try:
        import pymupdf
    except ModuleNotFoundError:
        sys.exit("PyMuPDF is missing: pip install pymupdf")

sys.path.append(os.path.join(os.path.dirname(os.path.abspath(__file__)), "logos"))
import ai_private_convert

mu = pymupdf.mupdf
NO_PDF = re.compile(r"saved\s+without\s+PDF\s+Content", re.I)
# MuPDF's SVG writer draws every gradient as <image x y width height href=png>. Real images have no x/y.
SHADE_IMG = re.compile(r'<image x="(-?\d+)" y="(-?\d+)" width="(\d+)" height="(\d+)" xlink:href="[^"]*"\s*/>')


class Refused(Exception):
    pass


class NoPdfContent(Exception):
    pass


def ghostscript():
    found = [os.environ.get("GHOSTSCRIPT"), shutil.which("gswin64c"), shutil.which("gs")]
    for root in (os.path.expanduser("~"), "C:/", "D:/", "R:/"):
        found += sorted(glob.glob(os.path.join(root, "MotionPipeline/tools/ghostscript*/bin/gswin64c.exe")), reverse=True)
    return next((g for g in found if g and os.path.exists(g)), None)


def postscript_to_pdf(path):
    gs = ghostscript()
    if not gs:
        raise Refused("PostScript/EPS file: needs Ghostscript (setup in scripts/README.md)")
    with tempfile.TemporaryDirectory() as tmp:
        pdf = os.path.join(tmp, "out.pdf")
        r = subprocess.run([gs, "-q", "-dSAFER", "-dBATCH", "-dNOPAUSE", "-dEPSCrop", "-sDEVICE=pdfwrite",
                            "-dAutoFilterColorImages=false", "-dColorImageFilter=/FlateEncode",
                            "-dAutoFilterGrayImages=false", "-dGrayImageFilter=/FlateEncode", "-o", pdf,
                            os.path.abspath(path)], capture_output=True, text=True, errors="replace", timeout=120)
        if r.returncode or not os.path.exists(pdf):
            raise Refused("Ghostscript could not read it: " + (r.stderr or r.stdout).strip()[-200:])
        with open(pdf, "rb") as f:
            return f.read()


def open_source(path):
    with open(path, "rb") as f:
        head = f.read(1024)
    if b"%PDF-" in head:
        doc = pymupdf.open(path, filetype="pdf")
    elif b"%!PS" in head or head[:4] == b"\xc5\xd0\xd3\xc6":  # the second is an EPS with a preview image
        doc = pymupdf.open("pdf", postscript_to_pdf(path))
    else:
        raise Refused("not an Illustrator, EPS or PDF file")
    if doc.needs_pass:
        raise Refused("password protected")
    if len(doc) == 0:
        raise Refused("no artboards")
    if NO_PDF.search(doc[0].get_text()):
        raise NoPdfContent
    return doc


def convert_private(path, stem, out, all_layers, png):
    """A file saved without PDF content: read Illustrator's own data instead."""
    svg, count, missing, hidden, (w, h), groups = ai_private_convert.convert(path, all_layers)
    file = os.path.join(out, stem + ".svg")
    with open(file, "w", encoding="utf-8", newline="\n") as f:
        f.write(svg)
    if png:
        ai_private_convert.write_png(file, file[:-4] + ".png")
    notes = ["saved without PDF content: read from Illustrator's own data, cropped to the artwork; compare it by eye"]
    if hidden and not all_layers:
        notes.append(f"hidden layers left out (--all-layers adds them): {', '.join(hidden)}")
    warn = [f"NOT DRAWN, missing from the SVG: {', '.join(missing)}"] if missing else []
    return notes, [(stem, f"{w:g}x{h:g}, {groups} layer group(s), 0 gradient(s)", warn)]


# ---- gradients -------------------------------------------------------------------------------------------

def shading_coords(doc):
    """/Coords of every linear/radial shading in the file, used to verify what we read from memory."""
    found = []
    for xref in range(1, doc.xref_length()):
        try:
            text = doc.xref_object(xref, compressed=True)
        except Exception:
            continue
        if "/Coords" not in text:
            continue
        for m in re.finditer(r"/Coords\s*(\[[^\]]*\]|\d+ 0 R)", text):
            arr = m.group(1)
            if arr.endswith("R"):
                arr = doc.xref_object(int(arr.split()[0]), compressed=True)
            found.append([float(v) for v in re.findall(r"-?\d*\.?\d+", arr)])
    return found


def read_coords(shade, known):
    """(extend, coords) of a linear/radial shade, or None. The bindings don't expose this union, so find it
    behind the `function` pointer and accept it only if the PDF holds a shading with the same /Coords."""
    if not shade.function:
        return None
    base, target = int(shade.this), int(shade.function)
    size = 320  # the struct is a little smaller; don't read further
    words = (ctypes.c_uint64 * (size // 8)).from_address(base)
    at = next((i * 8 for i, w in enumerate(words) if w == target), None)
    if at is None or ctypes.c_int.from_address(base + at + 8).value != shade.type:
        return None
    extend = tuple((ctypes.c_int * 2).from_address(base + at + 16))
    raw = tuple((ctypes.c_float * 6).from_address(base + at + 24))
    flat = [raw[0], raw[1], raw[3], raw[4]] if shade.type == 2 else list(raw)
    if any(v not in (0, 1) for v in extend):
        return None
    for k in known:
        if len(k) == len(flat) and all(abs(a - b) <= 1e-3 * max(1, abs(b)) for a, b in zip(flat, k)):
            return extend, raw
    return None


def colour_stops(shade):
    """The 256-entry colour table as the fewest [offset, rgb] stops that stay within 1/255 of it."""
    n, stride = shade.colorspace.n, shade.function_stride
    table = (ctypes.c_float * (256 * stride)).from_address(int(shade.function))
    cs, rgb = mu.FzColorspace(mu.ll_fz_keep_colorspace(shade.colorspace)), mu.fz_device_rgb()
    cols = []
    for i in range(256):
        c = mu.fz_convert_color(cs, [table[i * stride + k] for k in range(n)], rgb, mu.FzColorspace(),
                                mu.FzColorParams())
        cols.append([min(1, max(0, v)) * 255 for v in c[:3]])
    keep, start = [0], 0
    while start < 255:
        end = start + 1
        while end < 255:
            e = end + 1
            if any(abs(cols[start][k] + (cols[e][k] - cols[start][k]) * (i - start) / (e - start) - cols[i][k]) > 1
                   for i in range(start + 1, e) for k in range(3)):
                break
            end = e
        keep.append(end)
        start = end
    return [(i / 255, "#%02x%02x%02x" % tuple(round(v) for v in cols[i])) for i in keep]


class ShadeReader(mu.FzDevice2):
    """Records every gradient MuPDF draws, in the order and with the box its SVG writer uses."""

    def __init__(self, known):
        super().__init__()
        self.use_virtual_fill_shade()
        self.known, self.shades = known, []

    def fill_shade(self, ctx, shade, ctm, alpha, params):
        rec = {"box": None, "kind": shade.type}
        self.shades.append(rec)
        try:
            c = mu.FzMatrix(ctm.a, ctm.b, ctm.c, ctm.d, ctm.e, ctm.f)
            sh = mu.FzShade(mu.ll_fz_keep_shade(shade))
            box = mu.fz_round_rect(mu.fz_intersect_rect(mu.fz_bound_shade(sh, c), mu.fz_device_current_scissor(self)))
            rec["box"] = (box.x0, box.y0, box.x1 - box.x0, box.y1 - box.y0)
            if shade.type not in (2, 3) or shade.use_background:
                return
            got = read_coords(shade, self.known)
            if got:
                s = shade.matrix
                m = mu.fz_concat(mu.FzMatrix(s.a, s.b, s.c, s.d, s.e, s.f), c)
                rec.update(extend=got[0], coords=got[1], stops=colour_stops(shade),
                           matrix=(m.a, m.b, m.c, m.d, m.e, m.f))
        except Exception as e:  # an exception must not cross back into MuPDF; the bitmap stays and is reported
            rec["error"] = str(e)


def gradient_def(gid, s):
    """SVG <linearGradient>/<radialGradient>, or None when SVG can't express this one."""
    x0, y0, r0, x1, y1, r1 = s["coords"]
    stops, (ext0, ext1) = s["stops"], s["extend"]
    if s["kind"] == 3 and r0 > r1:  # SVG's outer circle must be the big one
        x0, y0, r0, x1, y1, r1 = x1, y1, r1, x0, y0, r0
        stops, ext0, ext1 = [(1 - o, c) for o, c in reversed(stops)], ext1, ext0
    if s["kind"] == 2:
        tag, geo = "linearGradient", f'x1="{x0:g}" y1="{y0:g}" x2="{x1:g}" y2="{y1:g}"'
    else:
        if r1 <= 0 or (x1 - x0) ** 2 + (y1 - y0) ** 2 > (r1 - r0) ** 2 + 1e-6:
            return None  # cone-shaped radial: no SVG equivalent
        if r0 > 0:
            if abs(x1 - x0) + abs(y1 - y0) > 1e-3 * r1:
                return None
            # concentric ring: start the stops at r0/r1 (fr="" isn't supported everywhere)
            stops = [(r0 / r1 + o * (1 - r0 / r1), c) for o, c in stops]
        tag, geo = "radialGradient", f'cx="{x1:g}" cy="{y1:g}" r="{r1:g}" fx="{x0:g}" fy="{y0:g}"'
    xml = [f'<stop offset="{o:.5g}" stop-color="{c}"/>' for o, c in stops]
    clear = '<stop offset="{:.5g}" stop-color="{}" stop-opacity="0"/>'
    if not ext0 and not (s["kind"] == 3 and r0 == 0):
        xml.insert(0, clear.format(stops[0][0], stops[0][1]))
    if not ext1:
        xml.append(clear.format(stops[-1][0], stops[-1][1]))
    m = " ".join(f"{v:.7g}" for v in s["matrix"])
    return f'<{tag} id="{gid}" gradientUnits="userSpaceOnUse" {geo} gradientTransform="matrix({m})">{"".join(xml)}</{tag}>'


def restore_gradients(svg, page, known):
    """Swap the gradient bitmaps in MuPDF's SVG for real gradients. Returns (svg, swapped, left as bitmap)."""
    if not SHADE_IMG.search(svg):
        return svg, 0, 0
    reader = ShadeReader(known)
    mu.fz_run_page(page.this, reader, mu.FzMatrix(), mu.FzCookie())
    mu.fz_close_device(reader)
    queue = [s for s in reader.shades if s["box"] and s["box"][2] > 0 and s["box"][3] > 0]
    defs, count = [], [0, 0]

    def swap(m):
        box = tuple(int(v) for v in m.groups())
        while queue and queue[0]["box"] != box:  # the box must match exactly, so a gradient can't land elsewhere
            queue.pop(0)
        s = queue.pop(0) if queue else {}
        d = gradient_def(f"grad_{len(defs) + 1}", s) if s.get("stops") else None
        if not d:
            count[1] += 1
            return m.group(0)
        defs.append(d)
        count[0] += 1
        return '<rect x="%d" y="%d" width="%d" height="%d" fill="url(#grad_%d)"/>' % (*box, len(defs))

    svg = SHADE_IMG.sub(swap, svg)
    if defs:
        head = re.search(r"<svg[^>]*>\n?", svg).end()
        svg = svg[:head] + "<defs>\n" + "\n".join(defs) + "\n</defs>\n" + svg[head:]
    return svg, count[0], count[1]


# ---- artboards -------------------------------------------------------------------------------------------

def name_layers(svg):
    """Figma names layers from id=, MuPDF only writes inkscape:label=. Adds unique ids, drops empty layers."""
    svg = re.sub(r'<g inkscape:groupmode="layer"[^>]*>\s*</g>\n?', "", svg)
    used = set(re.findall(r'\bid="([^"]*)"', svg))

    def add(m):
        base = re.sub(r"[^\w.-]+", "_", unescape(m.group(1), {"&quot;": '"', "&#x27;": "'"})).strip("_") or "Layer"
        name, i = base, 2
        while name in used:
            name, i = f"{base}_{i}", i + 1
        used.add(name)
        return f'{m.group(0)} id="{name}"'

    return re.sub(r'inkscape:label="([^"]*)"', add, svg)


def visible_box(page):
    """Bounds of the pixels that actually show (clipping respected), in page units."""
    scale = 2000 / max(page.rect.width, page.rect.height)
    pix = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=True)
    alpha, w = bytes(pix.samples)[pix.n - 1::pix.n], pix.width
    rows = [(y, alpha[y * w:(y + 1) * w]) for y in range(pix.height)]
    rows = [(y, r) for y, r in rows if r.strip(b"\0")]
    if not rows:
        return None
    x0 = min(w - len(r.lstrip(b"\0")) for _, r in rows)
    x1 = max(len(r.rstrip(b"\0")) for _, r in rows)
    box = pymupdf.Rect(x0 - 1, rows[0][0] - 1, x1 + 1, rows[-1][0] + 2) / scale
    return box & pymupdf.Rect(0, 0, page.rect.width, page.rect.height)


def convert(path, stem, out, crop=False, all_layers=False, png=False):
    os.makedirs(out, exist_ok=True)
    try:
        doc = open_source(path)
    except NoPdfContent:
        return convert_private(path, stem, out, all_layers, png)
    notes = []
    layers = doc.get_ocgs()
    off = (doc.get_layer() or {}).get("off") or []  # get_ocgs()["on"] misses some hidden layers
    hidden = [o["name"] for x, o in layers.items() if x in off]
    if hidden and all_layers:
        for item in doc.layer_ui_configs():  # set_layer(on=...) would leave the "off" list in force
            if not item["on"] and item["type"] != "label":
                doc.set_layer_ui_config(item["number"], 0)
        still = {item["text"] for item in doc.layer_ui_configs() if not item["on"] and item["type"] != "label"}
        if still:
            notes.append(f"could not switch on: {', '.join(sorted(still))}")
    elif hidden:
        notes.append(f"hidden layers left out (--all-layers adds them): {', '.join(hidden)}")
    known = shading_coords(doc)
    results = []
    for i, page in enumerate(doc):
        name = stem if len(doc) == 1 else f"{stem}_AB{i + 1}"
        warn = []
        if crop:
            box = visible_box(page)
            if box is None:
                results.append((name, None, ["empty artboard, skipped"]))
                continue
            page.set_cropbox(pymupdf.Rect(box + (page.cropbox.x0, page.cropbox.y0) * 2))
        svg = page.get_svg_image(text_as_path=True)
        svg, grads, baked = restore_gradients(svg, page, known)
        images = len(re.findall(r"<image\b", svg)) - baked
        svg = name_layers(svg)
        if baked:
            warn.append(f"{baked} gradient(s) kept as LOW-RES BITMAP (mesh or unsupported type)")
        if images:
            warn.append(f"{images} bitmap image(s) inside (placed photo or baked effect), not vector")
        if not re.search(r"<(path|rect|use)\b", re.sub(r"<defs>.*?</defs>", "", svg, flags=re.S)):
            warn.append("no vector artwork on this artboard")
        with open(os.path.join(out, name + ".svg"), "w", encoding="utf-8", newline="\n") as f:
            f.write(svg)
        if png:
            s = 1600 / max(page.rect.width, page.rect.height)
            page.get_pixmap(matrix=pymupdf.Matrix(s, s), alpha=True).save(os.path.join(out, name + ".png"))
        groups = len(re.findall(r'inkscape:groupmode="layer"', svg))
        info = f"{page.rect.width:g}x{page.rect.height:g}, {groups} layer group(s), {grads} gradient(s)"
        results.append((name, info, warn))
    return notes, results


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("inputs", nargs="+")
    ap.add_argument("--out")
    ap.add_argument("--crop", action="store_true")
    ap.add_argument("--all-layers", action="store_true")
    ap.add_argument("--png", action="store_true")
    a = ap.parse_args()
    files = []
    for p in a.inputs:
        if os.path.isdir(p):  # "._x.ai" files are macOS metadata, not artwork
            files += [os.path.join(p, n) for n in sorted(os.listdir(p))
                      if n.lower().endswith((".ai", ".eps")) and not n.startswith("._")]
        else:
            files.append(p)
    if not files:
        sys.exit("no .ai or .eps files found")
    failed, warned, written = 0, 0, set()
    for path in files:
        out = os.path.abspath(a.out or os.path.join(os.path.dirname(os.path.abspath(path)), "svg"))
        stem, ext = os.path.splitext(os.path.basename(path))
        if (out, stem.lower()) in written:  # logo.ai next to logo.eps
            stem += "_" + ext[1:].lower()
        try:
            if (out, stem.lower()) in written:
                raise Refused(f"{stem}.svg was already written from another file, use a different --out")
            written.add((out, stem.lower()))
            notes, results = convert(path, stem, out, a.crop, a.all_layers, a.png)
        except Exception as e:
            failed += 1
            print(f"FAIL  {path}: {e}")
            continue
        for name, info, warn in results:
            print(f"{'WARN' if warn else 'OK  '}  {name}.svg  {info or ''}")
            for w in warn:
                print(f"        - {w}")
        for n in notes:
            print(f"        note: {n}")
        warned += any(w for _, _, w in results)
    print(f"{len(files) - failed}/{len(files)} converted, {warned} with warnings, {failed} failed")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    main()
